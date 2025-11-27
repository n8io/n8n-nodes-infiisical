import type { INodeProperties } from 'n8n-workflow';
import { secretGetDescription } from './get';
import { secretGetManyDescription } from './getAll';

const showOnlyForSecrets = {
	resource: ['secret'],
};

export const secretDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForSecrets,
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get a secret',
				description: 'Get a single secret by name',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many secrets',
				description: 'Get multiple secrets from a workspace',
			},
		],
		default: 'get',
	},
	...secretGetDescription,
	...secretGetManyDescription,
];

