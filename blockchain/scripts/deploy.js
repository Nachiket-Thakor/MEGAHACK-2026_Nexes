const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying TrustSentinel contract...");
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  const Contract = await ethers.getContractFactory("TrustSentinel");
  const contract = await Contract.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  console.log("\n✅ TrustSentinel deployed to:", address);
  console.log("→ Copy this address to your backend .env as CONTRACT_ADDRESS\n");
}

main().catch((e) => { console.error(e); process.exit(1); });
