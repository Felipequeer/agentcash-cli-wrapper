# Agentcash CLI Wrapper 🚀

An enhanced CLI wrapper for [Agentcash](https://github.com/anthropics/agentcash) with productivity features.

## Features

- 📜 **Command History** - Never lose track of your API calls
- ⭐ **Favorites** - Save frequently used endpoints
- 📦 **Batch Operations** - Execute multiple requests at once
- 💰 **Cost Tracking** - Monitor your spending across sessions
- 🔧 **Quick Templates** - Pre-built request templates

## Installation

```bash
npm install -g agentcash-cli-wrapper
```

## Usage

```bash
# Check balance with history tracking
acw balance

# Save a favorite endpoint
acw favorite save "People Search" "https://stableenrich.dev/api/apollo/people-search"

# List favorites
acw favorite list

# Batch requests from a file
acw batch ./requests.json

# View spending history
acw history

# Export session data
acw export
```

## Configuration

Stored in `~/.agentcash-wrapper-config.json`

## Examples

### Saving a favorite

```bash
acw favorite save "Apollo Search" "https://stableenrich.dev/api/apollo/people-search" -m POST -b '{"query": "engineer"}'
```

### Batch operations

Create `batch.json`:
```json
{
  "requests": [
    {"url": "https://stableenrich.dev/api/apollo/search", "method": "POST", "body": {"query": "developer"}},
    {"url": "https://stableenrich.dev/api/exa/search", "method": "POST", "body": {"query": "AI news"}}
  ]
}
```

Run:
```bash
acw batch batch.json
```

## License

MIT
