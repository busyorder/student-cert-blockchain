import { Web3 } from "web3";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// verify-cert.js (Node)
const Web3 = require("web3");
const fs = require("fs");
require("dotenv").config();

const provider = process.env.PROVIDER || "http://127.0.0.1:7545";
const web3 = new Web3(provider);

const build = JSON.parse(fs.readFileSync("./build/contracts/CertRegistry.json"));
const abi = build.abi;
const addr = process.env.CONTRACT_ADDRESS || process.env.REACT_APP_CONTRACT_ADDRESS;

const contract = new web3.eth.Contract(abi, addr);
const hash = process.argv[2];

(async () => {
  try {
    const res = await contract.methods.verifyCertificate(hash).call();
    console.log("Verified:", res);
  } catch (err) {
    console.error("Verify error:", err.toString());
  }
})();
