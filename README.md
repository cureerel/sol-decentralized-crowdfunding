# Decentralized Crowdfunding (Solana + Anchor)

This project is a Solana smart contract built using the Anchor framework. It implements a decentralized crowdfunding system with campaign creation, donations, and withdrawal logic.

---

## Prerequisites

Before running this project, ensure you have the following installed:

### 1. Solana CLI

```bash
solana --version
````

### 2. Anchor Version Manager (AVM)


```bash
avm --version
```

### 3. Rust Toolchain

```bash
rustc --version
cargo --version
```


### 4. Node.js + Yarn

```bash
node --version
yarn --version
```

---

## Clone the Repository

```bash
git clone https://github.com/cureerel/sol-decentralized-crowdfunding
cd sol-decentralized-crowdfunding
```

---

## Setup Project

Install dependencies:

```bash
yarn install
```

---

## Cluster Configuration

Ensure Anchor is configured to localnet:

```toml
[provider]
cluster = "localnet"
wallet = "~/.config/solana/id.json"
```

---

## Development Workflow

### 1. Start Local Solana Validator

```bash
solana-test-validator
```

Keep this running in a separate terminal.

---

### 2. Build the Program

```bash
anchor build
```

---

### 3. Deploy the Program

```bash
anchor deploy
```

---

### 4. Run Tests

```bash
anchor test
```

---

## Clean Workflow

```bash
anchor build
anchor deploy
anchor test --skip-local-validator
```

(Use `--skip-local-validator` if `solana-test-validator` is already running)

---

## Project Structure

```text
programs/
  decentralized-crowdfunding/   # Rust smart contract
tests/
  decentralized-crowdfunding.ts # Anchor tests
Anchor.toml                     # Project configuration
target/                         # Build output
```

---

## Troubleshooting

### 1. Program ID mismatch

```bash
anchor keys sync
```

---

### 2. ts-node or test errors

```bash
yarn install
yarn add -D ts-node ts-mocha typescript
```

---

### 3. Clean rebuild

```bash
rm -rf target .anchor node_modules
yarn install
anchor build
```

---

## Notes

* Always use `localnet` for development
* Do not deploy directly to mainnet without testing
* Ensure wallet has SOL for deployments

---
Github [Cureerel](https://github.com/cureerel) \
Website [Cureerel](https://cureerel.com)