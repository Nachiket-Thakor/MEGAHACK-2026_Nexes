// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TrustSentinel {
    mapping(bytes32 => bool)    private storedHashes;
    mapping(bytes32 => uint256) private timestamps;
    mapping(bytes32 => address) private submitters;
    uint256 public totalHashes;

    event HashStored(bytes32 indexed hash, address indexed sender, uint256 timestamp);

    function storeHash(bytes32 _hash) external {
        require(!storedHashes[_hash], "Hash already stored");
        storedHashes[_hash] = true;
        timestamps[_hash]   = block.timestamp;
        submitters[_hash]   = msg.sender;
        totalHashes++;
        emit HashStored(_hash, msg.sender, block.timestamp);
    }

    function verifyHash(bytes32 _hash) external view returns (bool) {
        return storedHashes[_hash];
    }

    function getHashInfo(bytes32 _hash) external view returns (bool exists, uint256 timestamp, address submitter) {
        return (storedHashes[_hash], timestamps[_hash], submitters[_hash]);
    }
}
