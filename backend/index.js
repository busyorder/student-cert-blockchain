require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const Web3 = require('web3');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(bodyParser.json());

const provider = process.env.PROVIDER || "http://127.0.0.1:7545";
const web3 = new Web3(new Web3.providers.HttpProvider(provider));

const privateKey = process.env.PRIVATE_KEY || "";
const contractABI = JSON.parse(fs.readFileSync(path.join(__dirname, 'CertABI.json'), 'utf8')).abi;
const contractAddress = process.env.CONTRACT_ADDRESS || "";

if (!contractAddress) {
  console.warn("CONTRACT_ADDRESS not set in .env. Set CONTRACT_ADDRESS to your deployed contract address.");
}
const contract = new web3.eth.Contract(contractABI, contractAddress);

app.post('/issue', async (req, res) => {
  try {
    const { studentName, studentId, course, grade, issuedAt } = req.body;
    if (!privateKey) return res.status(500).json({ error: "PRIVATE_KEY not set in .env" });
    const account = web3.eth.accounts.privateKeyToAccount(privateKey);
    const data = contract.methods.issueCertificate(studentName, studentId, course, grade, issuedAt).encodeABI();

    const tx = {
      to: contractAddress,
      data,
      gas: 3000000
    };

    const signed = await account.signTransaction(tx);
    const receipt = await web3.eth.sendSignedTransaction(signed.rawTransaction);
    res.json({ success: true, receipt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.toString() });
  }
});

app.get('/verify/:certHash', async (req, res) => {
  try {
    const certHash = req.params.certHash;
    const hashBytes = certHash.startsWith('0x') ? certHash : '0x' + certHash;
    const exists = await contract.methods.exists(hashBytes).call();
    if (!exists) return res.status(404).json({ error: 'Certificate not found' });

    const data = await contract.methods.verifyCertificate(hashBytes).call();
    res.json({
      issuer: data[0],
      studentName: data[1],
      studentId: data[2],
      course: data[3],
      grade: data[4],
      issuedAt: data[5],
      valid: data[6]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.toString() });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
