import type { INodeProperties } from 'n8n-workflow';

const showOnlyForSecretGetMany = {
	operation: ['getAll'],
	resource: ['secret'],
};

export const secretGetManyDescription: INodeProperties[] = [
	{
		displayName: 'Environment',
		name: 'environment',
		type: 'string',
		displayOptions: { show: showOnlyForSecretGetMany },
		default: '',
		required: false,
		placeholder: '< credential environment >',
		description: 'The environment slug (e.g., dev, staging, prod). Defaults to the value set in credentials, or "dev" if not specified. You can type any environment slug.',
	},
	{
		displayName: 'Secret Path',
		name: 'secretPath',
		type: 'string',
		displayOptions: { show: showOnlyForSecretGetMany },
		default: '/',
		placeholder: '/',
		description: 'The path to the secrets (e.g., /app/database). Defaults to root (/).',
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: showOnlyForSecretGetMany,
		},
		default: true,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: {
			show: {
				...showOnlyForSecretGetMany,
				returnAll: [false],
			},
		},
		typeOptions: {
			minValue: 1,
			maxValue: 1000,
		},
		default: 100,
		description: 'Max number of results to return',
	},
	{
		displayName: 'Recursive',
		name: 'recursive',
		type: 'boolean',
		displayOptions: { show: showOnlyForSecretGetMany },
		default: false,
		description: 'Whether to list secrets recursively',
	},
	{
		displayName: 'Include Imports',
		name: 'includeImports',
		type: 'boolean',
		displayOptions: { show: showOnlyForSecretGetMany },
		default: false,
		description: 'Whether to include imported secrets',
	},
];

