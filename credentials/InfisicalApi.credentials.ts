import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class InfisicalApi implements ICredentialType {
	name = 'infisicalApi';

	displayName = 'Infisical API';

	icon = { light: 'file:infisical.svg', dark: 'file:infisical.dark.svg' } as const;

	// Link to your community node's README
	documentationUrl = 'https://github.com/n8io/n8n-nodes-infisical?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Service Token',
			name: 'serviceToken',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			placeholder: 'st.xxxxx.xxxxx',
			description:
				'Your Infisical service token. Generate one in your Infisical project settings under Service Tokens.',
		},
		{
			displayName: 'Project ID',
			name: 'projectId',
			type: 'string',
			required: true,
			default: '',
			placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
			description:
				'The ID of your Infisical project. You can find this in your project settings. Service tokens are project-scoped, so this must match the project the service token was created for.',
		},
		{
			displayName: 'Site URL',
			name: 'siteUrl',
			type: 'string',
			default: '',
			placeholder: 'https://app.infisical.com',
			description:
				'Your Infisical instance URL. Defaults to https://app.infisical.com for the cloud version. For self-hosted instances, use your instance URL (e.g., https://infisical.yourdomain.com).',
		},
		{
			displayName: 'Default Environment',
			name: 'defaultEnvironment',
			type: 'string',
			default: '',
			placeholder: 'dev',
			description:
				'The default environment slug to use in node configurations. This will be used as the default value for the Environment field in nodes. Leave empty to require manual selection.',
		},
	];
}
