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
		default: '',
		required: false,
		placeholder: '< defaults to credential environment >',
		description: 'The environment slug (e.g., dev, staging, prod). Defaults to the value set in credentials, or "dev" if not specified. You can type any environment slug.',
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

