# @n8io/n8n-nodes-infisical

This is an n8n community node. It lets you interact with the Infisical API in your n8n workflows.

Infisical is a secrets management platform that helps teams securely manage and sync secrets across their infrastructure. It can be used as a cloud service or self-hosted.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Development & Testing

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn
- An Infisical account or self-hosted instance for testing

### Building the Node

```bash
# Build the node
npm run build

# Build in watch mode (auto-rebuild on changes)
npm run build:watch
```

### Testing Locally

1. **Start n8n in development mode:**
   ```bash
   npm run dev
   ```
   This will:
   - Build your node
   - Start n8n with your custom node loaded
   - Open n8n in your browser (usually at `http://localhost:5678`)

2. **Test Credentials:**
   - In n8n, go to **Credentials** → **Add Credential**
   - Search for **Infisical API**
   - Fill in your credentials:
     - **Service Token**: Your Infisical service token
     - **Project ID**: Your Infisical project ID (must match the project the service token was created for)
     - **Site URL**: Your Infisical instance URL (defaults to https://app.infisical.com)
   - Click **Test** to verify credentials are valid
   - Click **Save** to store the credential

3. **Test the Node:**
   - Create a new workflow in n8n
   - Add the **Infisical** node
   - Configure the node:
     - Select **Secret** as the resource
     - Choose an operation (Get or Get Many)
     - Enter required parameters (Environment, Secret Name, etc.)
     - Select your Infisical API credential
   - Click **Execute Node** to test
   - Check the output to verify secrets are retrieved correctly

### Testing Checklist

- [ ] Credential test passes for all authentication methods (Service Token, Universal Auth, Access Token)
- [ ] Get Secret operation works correctly
- [ ] Get Many Secrets operation works correctly
- [ ] Error handling works (test with invalid credentials, missing secrets, etc.)
- [ ] Self-hosted Infisical instance works (if applicable)
- [ ] All default values work as expected
- [ ] Pagination works (Return All vs Limit)
- [ ] Secret paths work correctly
- [ ] Recursive listing works (for Get Many)
- [ ] Include imports works (for Get Many)

## Operations

### Secret Resource

- **Get**: Retrieve a single secret by name
- **Get Many**: Retrieve multiple secrets from a workspace

## Credentials

To use this node, you need to authenticate with the Infisical API. You can use either the cloud version or a self-hosted instance.

### Prerequisites

You can use Infisical in two ways:

1. **Cloud Version**: Sign up for an Infisical account at [https://app.infisical.com](https://app.infisical.com)
2. **Self-Hosted**: Deploy your own Infisical instance (no cloud account required)

### Setup

1. In n8n, go to **Credentials** → **Add Credential**
2. Search for **Infisical API**
3. Enter your credentials:
   - **Service Token**: Your Infisical service token (generate one in your project settings under Service Tokens)
   - **Project ID**: The ID of your Infisical project (found in your project settings). This must match the project your service token was created for.
   - **Site URL**: 
     - For cloud: Leave as default (`https://app.infisical.com`)
     - For self-hosted: Enter your Infisical instance URL (e.g., `https://infisical.yourdomain.com`)
4. Click **Test** to verify your credentials are valid
5. Click **Save** to store the credential

**Note:** Service tokens are scoped to a specific project, so the Project ID must match the project the service token was created for. You can find your Project ID in your Infisical project settings.

### Default Values

The following default values are used when fields are not specified:

**Credentials:**
- **Service Token**: Required
- **Project ID**: Required (must match the project your service token was created for)
- **Site URL**: `https://app.infisical.com` (cloud version, default)

**Node Parameters:**
- **Operation**: `get` (Get a single secret)
- **Environment**: `dev`
- **Secret Path**: `/` (root path)
- **Return All**: `true` (for Get Many operation)
- **Limit**: `100` (when Return All is false)
- **Recursive**: `false` (for Get Many operation)
- **Include Imports**: `false` (for Get Many operation)

## Compatibility

- **Minimum n8n version**: 1.0.0
- **Tested with n8n version**: Latest stable

## Usage

This node uses the official Infisical SDK to securely access secrets from your Infisical projects.

### Example: Get a Secret

1. Add the **Infisical** node to your workflow
2. Select **Secret** as the resource
3. Select **Get** as the operation (default)
4. Enter the **Environment** (defaults to `dev` if not specified)
5. Enter the **Secret Name** (e.g., `DATABASE_URL`)
6. Optionally specify the **Secret Path** (defaults to `/` if not specified)
7. Connect your Infisical API credentials (service token is project-scoped)
8. Execute the workflow

The secret value will be returned in the output data.

### Example: Get Many Secrets

1. Add the **Infisical** node to your workflow
2. Select **Secret** as the resource
3. Select **Get Many** as the operation
4. Enter the **Environment** (defaults to `dev` if not specified)
5. Optionally specify:
   - **Secret Path** (defaults to `/` if not specified)
   - **Return All** (defaults to `true` - returns all secrets)
   - **Limit** (only shown when Return All is `false`, defaults to `100`)
   - **Recursive** (defaults to `false`)
   - **Include Imports** (defaults to `false`)
7. Connect your Infisical API credentials
8. Execute the workflow

All matching secrets will be returned in the output data.

For more information on getting started with n8n, see the [Try it out](https://docs.n8n.io/try-it-out/) documentation.

## Publishing

### Prerequisites

- npm account with access to publish `@n8io/n8n-nodes-infisical`
- npm authentication configured (use `npm login` or set up an npm token)
- All changes committed to git
- Clean working directory (no uncommitted changes)

### Publishing Steps

1. **Ensure the package is built:**
   ```bash
   npm run build
   ```

2. **Run linting to ensure code quality:**
   ```bash
   npm run lint
   ```

3. **Publish using the release script:**
   ```bash
   npm run release
   ```
   
   This will:
   - Run the `prepublishOnly` hook which builds the package
   - Use `release-it` to handle version bumping, git tagging, and npm publishing
   - Follow semantic versioning (patch, minor, or major version bump)

4. **Alternative: Manual publish**
   
   If you need to publish manually:
   ```bash
   # Build the package
   npm run build
   
   # Publish to npm
   npm publish
   ```
   
   **Note:** The `prepublishOnly` script will automatically run before publishing, which ensures the package is built correctly.

### Version Bumping

The `release` script uses `release-it` which will prompt you to:
- Select the version bump type (patch, minor, or major)
- Create a git tag
- Push changes to the repository
- Publish to npm

You can also specify the version bump directly:
```bash
npm run release -- --patch   # 1.0.0 -> 1.0.1
npm run release -- --minor   # 1.0.0 -> 1.1.0
npm run release -- --major   # 1.0.0 -> 2.0.0
```

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [Infisical Documentation](https://infisical.com/docs)
