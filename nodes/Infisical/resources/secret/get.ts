import type { INodeProperties } from 'n8n-workflow';

const showOnlyForSecretGet = {
	operation: ['get'],
	resource: ['secret'],
};

export const secretGetDescription: INodeProperties[] = [
	{
		displayName: 'Environment',
		name: 'environment',
		type: 'string',
		displayOptions: { show: showOnlyForSecretGet },
		default: 'dev',
		required: true,
		placeholder: 'dev',
		description: 'The environment (e.g., dev, staging, prod). Defaults to "dev".',
	},
	{
		displayName: 'Secret Name',
		name: 'secretName',
		type: 'string',
		displayOptions: { show: showOnlyForSecretGet },
		default: '',
		required: true,
		placeholder: 'DATABASE_URL',
		description: 'The name of the secret to retrieve',
	},
	{
		displayName: 'Secret Path',
		name: 'secretPath',
		type: 'string',
		displayOptions: { show: showOnlyForSecretGet },
		default: '/',
		placeholder: '/',
		description: 'The path to the secret (e.g., /app/database). Defaults to root (/).',
	},
];

