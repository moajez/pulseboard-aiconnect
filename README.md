# PulseBoard — AI Product Roadmap & Feedback Portal

A lightweight Product Roadmap, Changelog & Customer Feedback Portal built with [**TensorPass AI Connect**](https://github.com/tensorpass/aiconnect) (`@tensorpass/aiconnect` + `@tensorpass/aiconnect-react`) and the **Model Context Protocol (MCP)**.

Visitors explore shipped releases, read feature specifications, and submit confirmed upvotes + customer use-cases **on their own ChatGPT, Claude, Gemini, OpenRouter, or TensorPass account** — with **$0 site inference cost** and **no provider API keys on the server**.

## What It Demonstrates

- **AI Search (`<AiSearch>`)**: Natural-language search bar over roadmap items and release notes backed by `/api/mcp`.
- **AI Product Copilot (`<AiChatPopup>`)**: Interactive assistant with tool approval (`approval={{ mode: 'ask' }}`), a custom `approvalDetails` preview before recording votes, and `renderToolResults` confirmation cards.
- **Stateless Streamable HTTP MCP Server (`/api/mcp`)**:
  - `list_roadmap_filters` (`readOnlyHint: true`) — product areas, lifecycle statuses, and release tags.
  - `search_roadmap_items` (`readOnlyHint: true`) — bounded keyword and filter search.
  - `get_roadmap_item` (`readOnlyHint: true`) — full problem statement, acceptance criteria, and customer feedback quotes.
  - `submit_feature_vote` (`readOnlyHint: false`) — gated behind AI Connect's approval card so visitors confirm before voting.
  - Output checked with `checkToolResult` from `@tensorpass/aiconnect`.
- **Web Account Return Route (`/aiconnect/callback`)**: Calls `finishSignIn()` from `@tensorpass/aiconnect/callback` for visitors connecting via OpenRouter without the browser extension.
- **Content-Security-Policy**: Configured with `LOCAL_CONNECT_SOURCES` from `@tensorpass/aiconnect/local-connection`.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3040` with the [AI Wallet extension](https://tensorpass.app/wallet) (or sign in with OpenRouter in the connect window).

## License

Apache-2.0
