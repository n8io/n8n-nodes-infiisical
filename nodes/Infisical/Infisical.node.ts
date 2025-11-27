import type {
	ICredentialTestFunctions,
	ICredentialsDecrypted,
	IExecuteFunctions,
	INodeCredentialTestResult,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError, NodeConnectionTypes } from 'n8n-workflow';
import { InfisicalSDK } from '@infisical/sdk';
import { secretDescription } from './resources/secret';

// Constants to avoid magic strings
const RESOURCE_SECRET = 'secret';
const OPERATION_GET = 'get';
const OPERATION_GET_ALL = 'getAll';

const DEFAULT_SECRET_PATH = '/';
const DEFAULT_LIMIT = 100;

export class Infisical implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Infisical',
		name: 'infisical',
		icon: { light: 'file:infisical.svg', dark: 'file:infisical.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with the Infisical API to fetch and manage secrets',
		defaults: {
			name: 'Infisical',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'infisicalApi',
				required: true,
				testedBy: 'testInfisicalApiCredentials',
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Secret',
						value: 'secret',
					},
				],
				default: 'secret',
			},
			...secretDescription,
		],
	};

	methods = {
		credentialTest: {
			async testInfisicalApiCredentials(
				this: ICredentialTestFunctions,
				credential: ICredentialsDecrypted,
			): Promise<INodeCredentialTestResult> {
				try {
					// Ensure credential.data is an object before accessing its properties
					if (!credential.data || typeof credential.data !== 'object') {
						return {
							status: 'Error',
							message: 'Invalid credential data structure.',
						};
					}

					const credentials = credential.data as {
						siteUrl?: string;
						serviceToken?: string;
						projectId?: string;
					};

					const siteUrl = credentials.siteUrl || 'https://app.infisical.com';
					const serviceToken = credentials.serviceToken;
					const projectId = credentials.projectId;

					if (!siteUrl || typeof siteUrl !== 'string' || siteUrl.trim() === '') {
						return {
							status: 'Error',
							message: 'Site URL is required',
						};
					}

					if (!serviceToken) {
						return {
							status: 'Error',
							message: 'Service token is required',
						};
					}

					if (!projectId || typeof projectId !== 'string' || projectId.trim() === '') {
						return {
							status: 'Error',
							message: 'Project ID is required',
						};
					}

					// Initialize SDK
					const client = new InfisicalSDK({
						siteUrl: siteUrl.trim(),
					});

					// Authenticate with service token
					client.auth().accessToken(serviceToken);

					// Test authentication with a lightweight API call
					try {
						await client.secrets().listSecrets({
							projectId: projectId.trim(),
							environment: 'dev',
							viewSecretValue: false,
						});
					} catch (error: any) {
						// 401 = auth failed
						if (error?.response?.status === 401 || error?.status === 401) {
							throw new Error('Invalid service token');
						}
						// 400 = bad request (might be invalid project ID)
						if (error?.response?.status === 400 || error?.status === 400) {
							const errorMessage = error?.response?.data?.message || error?.message || 'Bad request';
							if (errorMessage.toLowerCase().includes('project') || errorMessage.toLowerCase().includes('workspace')) {
								throw new Error('Invalid Project ID. Please verify the Project ID matches the project your service token was created for.');
							}
							// Other 400 errors might be OK (like environment not found)
						}
						// Other errors (like 404) mean auth worked but project/environment doesn't exist - that's OK for testing
					}

					return {
						status: 'OK',
						message: 'Connection successful!',
					};
				} catch (error) {
					return {
						status: 'Error',
						message: error instanceof Error ? error.message : 'Connection failed',
					};
				}
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// Get credentials
		const credentials = await this.getCredentials('infisicalApi');
		
		// Validate and get site URL (should always be present due to default in credentials)
		const siteUrl = credentials.siteUrl as string;
		if (!siteUrl || typeof siteUrl !== 'string' || siteUrl.trim() === '') {
			throw new NodeOperationError(this.getNode(), 'Site URL is required. Please configure it in your Infisical API credentials.');
		}

		const serviceToken = credentials.serviceToken as string;
		if (!serviceToken) {
			throw new NodeOperationError(this.getNode(), 'Service token is required. Please configure it in your Infisical API credentials.');
		}

		const projectId = credentials.projectId as string;
		if (!projectId || typeof projectId !== 'string' || projectId.trim() === '') {
			throw new NodeOperationError(this.getNode(), 'Project ID is required. Please configure it in your Infisical API credentials.');
		}

		// Get default environment from credentials, fallback to 'dev'
		const defaultEnvironment = (credentials.defaultEnvironment as string) || 'dev';

		// Initialize SDK
		const client = new InfisicalSDK({
			siteUrl: siteUrl.trim(),
		});

		// Authenticate with service token
		client.auth().accessToken(serviceToken);

		// Process each item
		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				if (resource === RESOURCE_SECRET) {
					if (operation === OPERATION_GET) {
						const environment = (this.getNodeParameter('environment', i) as string) || defaultEnvironment;
						const secretName = this.getNodeParameter('secretName', i) as string;
						const secretPath = (this.getNodeParameter('secretPath', i) as string) || DEFAULT_SECRET_PATH;

						// List secrets and find the one we want
						let secrets;
						try {
							const response = await client.secrets().listSecrets({
								projectId: projectId.trim(),
								environment,
								secretPath,
								viewSecretValue: true,
							});
							secrets = response.secrets;
						} catch (error: any) {
							throw new NodeApiError(this.getNode(), error, {
								message: `Failed to retrieve secrets from Infisical. Environment: ${environment}`,
							});
						}

						const secret = secrets.find((s: { secretKey: string }) => s.secretKey === secretName);

						if (!secret) {
							throw new NodeOperationError(this.getNode(), `Secret "${secretName}" not found in path "${secretPath}" in environment "${environment}"`);
						}

						returnData.push({
							json: {
								id: secret.id,
								secretKey: secret.secretKey,
								secretValue: secret.secretValue,
								secretComment: secret.secretComment,
								secretPath: secret.secretPath,
								type: secret.type,
								workspaceId: secret.workspaceId,
								environment: secret.environment,
								createdAt: secret.createdAt,
								updatedAt: secret.updatedAt,
								version: secret.version,
								tags: secret.tags,
							},
							pairedItem: { item: i },
						});
					} else if (operation === OPERATION_GET_ALL) {
						const environment = (this.getNodeParameter('environment', i) as string) || defaultEnvironment;
						const secretPath = (this.getNodeParameter('secretPath', i) as string) || DEFAULT_SECRET_PATH;
						const returnAll = this.getNodeParameter('returnAll', i, false) as boolean;
						const recursive = (this.getNodeParameter('recursive', i, false) as boolean) || false;
						const includeImports = (this.getNodeParameter('includeImports', i, false) as boolean) || false;

						let secrets;

						try {
							if (includeImports) {
								secrets = await client.secrets().listSecretsWithImports({
									projectId: projectId.trim(),
									environment,
									secretPath,
									viewSecretValue: true,
									recursive,
								});
							} else {
								const response = await client.secrets().listSecrets({
									projectId: projectId.trim(),
									environment,
									secretPath,
									viewSecretValue: true,
									recursive,
								});
								secrets = response.secrets;
							}
						} catch (error: any) {
							throw new NodeApiError(this.getNode(), error, {
								message: `Failed to retrieve secrets from Infisical. Environment: ${environment}, Path: ${secretPath}`,
							});
						}

						if (!returnAll) {
							const limit = this.getNodeParameter('limit', i, DEFAULT_LIMIT) as number;
							secrets = secrets.slice(0, limit);
						}

						for (const secret of secrets) {
							returnData.push({
								json: {
									id: secret.id,
									secretKey: secret.secretKey,
									secretValue: secret.secretValue,
									secretComment: secret.secretComment,
									secretPath: secret.secretPath,
									type: secret.type,
									workspaceId: secret.workspaceId,
									environment: secret.environment,
									createdAt: secret.createdAt,
									updatedAt: secret.updatedAt,
									version: secret.version,
									tags: secret.tags,
								},
								pairedItem: { item: i },
							});
						}
					}
				}
			} catch (error) {
				if (this.continueOnFail()) {
					const errorMessage = error instanceof NodeApiError || error instanceof NodeOperationError
						? error.message
						: error instanceof Error
							? error.message
							: String(error);
					
					returnData.push({
						json: {
							error: errorMessage,
							...(error instanceof NodeApiError && error.context ? { context: error.context } : {}),
						},
						pairedItem: { item: i },
					});
					continue;
				}
				// Re-throw n8n error types as-is, wrap others
				if (error instanceof NodeApiError || error instanceof NodeOperationError) {
					throw error;
				}
				throw new NodeOperationError(this.getNode(), error instanceof Error ? error.message : String(error));
			}
		}

		return [returnData];
	}
}
