require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20",
  networks: {
    localhost: { url: "http://127.0.0.1:8545" },
    sepolia: {
     url: "https://blue-thrumming-needle.ethereum-sepolia.quiknode.pro/c642a40728d062199568b8258611696e38701a47/",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      timeout:  120000,
    },
  },
};
