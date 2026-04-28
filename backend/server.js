import dotenv from "dotenv";
dotenv.config();

import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load ABI safely (NO import assert)
const abiPath = path.join(__dirname, "../frontend/src/CertABI.json");
const abi = JSON.parse(fs.readFileSync(abiPath, "utf-8")).abi;

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Provider + Wallet
const provider = new ethers.JsonRpcProvider(process.env.PROVIDER);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Contract instance
const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  abi,
  wallet
);

// --- ISSUE Certificate ---
app.post("/issue", async (req, res) => {
  try {
    const { studentName, studentId, course, grade } = req.body;
    const issuedAt = Math.floor(Date.now() / 1000);

    const tx = await contract.issueCertificate(
      studentName,
      studentId,
      course,
      grade,
      issuedAt
    );

    const receipt = await tx.wait();
    console.log("✅ Issue TX hash:", receipt.hash);

    const certHash = ethers.solidityPackedKeccak256(
      ["string", "string", "uint256", "address"],
      [studentId, course, issuedAt, wallet.address]
    );

    res.json({ success: true, certHash });
  } catch (err) {
    console.error("❌ Issue error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- VERIFY Certificate ---
app.post("/verify", async (req, res) => {
  try {
    const { certHash } = req.body;

    console.log("🔍 Verifying hash:", certHash);

    const result = await contract.verifyCertificate(certHash);

    if (!result || result.studentName === "") {
      return res.json({ success: false, error: "Certificate not found" });
    }

    res.json({
      success: true,
      certificate: {
        issuer: result.issuer,
        studentName: result.studentName,
        studentId: result.studentId,
        course: result.course,
        grade: result.grade,
        issuedAt: result.issuedAt.toString(),
        valid: result.valid
      }
    });
  } catch (err) {
    console.error("❌ Verify error:", err);
    res.json({ success: false, error: err.message });
  }
});

const PORT = process.env.BACKEND_PORT || 4000;
app.listen(PORT, () =>
  console.log(`🚀 Backend running on http://localhost:${PORT}`)
);
