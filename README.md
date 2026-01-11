# 🐳 USDC Whale Watcher (Event Indexer)

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Tech: Viem](https://img.shields.io/badge/Tech-Viem_Log_Filtering-red)
![Network: Ethereum Mainnet](https://img.shields.io/badge/Network-Ethereum_Mainnet-blue)

A high-performance **Blockchain Event Indexer** that listens to the Ethereum Mainnet for specific Smart Contract events.
This instance monitors the **USDC Contract** for `Transfer` events exceeding **$5,000**, effectively acting as a "Whale Alert" system without relying on third-party APIs like Etherscan.

## ⚡ The Engineering Logic
Standard RPC calls (`getBalance`) only show the *current state*. To see history, we must parse **Event Logs**.
1.  **Topic Filtering:** We listen for the Keccak-256 hash of `Transfer(address,address,uint256)`.
2.  **Block Range Locking:** We scan a strict 10-block window to ensure consistency and speed.
3.  **Hex Decoding:** We parse raw Hexadecimal payloads (`0x0...`) into human-readable USD values using Viem utils.

## 🛠️ Tech Stack
- **Frontend:** Next.js 15, TailwindCSS
- **Blockchain I/O:** Viem (Low-level `eth_getLogs`)
- **Infrastructure:** Alchemy Node API (Ethereum Mainnet)

## 📦 Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/brainwash2/alchemy-event-indexer.git
    cd alchemy-event-indexer
    ```

2.  **Install Dependencies**
    ```bash
    npm install --legacy-peer-deps
    ```

3.  **Environment Setup**
    Create `.env.local`:
    ```bash
    # Must support Ethereum Mainnet
    NEXT_PUBLIC_ALCHEMY_API_KEY=your_api_key_here
    ```

4.  **Run Locally**
    ```bash
    npm run dev
    ```

---
*Built as Project #5 of the Web3 Architecture Series.*