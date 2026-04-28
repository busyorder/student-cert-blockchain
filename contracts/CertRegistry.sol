// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertRegistry {
    address public owner;

    struct Certificate {
        address issuer;
        string studentName;
        string studentId;
        string course;
        string grade;
        uint256 issuedAt;
        bool valid;
    }

    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(bytes32 indexed certHash, address indexed issuer);
    event CertificateRevoked(bytes32 indexed certHash, address indexed issuer);

    constructor() {
        owner = msg.sender;
    }

    // ✅ Issue Certificate
    function issueCertificate(
        string memory studentName,
        string memory studentId,
        string memory course,
        string memory grade
    ) public returns (bytes32) {
        uint256 issuedAt = block.timestamp;

        bytes32 certHash = keccak256(
            abi.encodePacked(studentId, course, issuedAt, msg.sender)
        );

        require(certificates[certHash].issuedAt == 0, "Certificate already exists");

        certificates[certHash] = Certificate({
            issuer: msg.sender,
            studentName: studentName,
            studentId: studentId,
            course: course,
            grade: grade,
            issuedAt: issuedAt,
            valid: true
        });

        emit CertificateIssued(certHash, msg.sender);
        return certHash;
    }

    // ✅ Verify Certificate
    function verifyCertificate(bytes32 certHash)
        public
        view
        returns (
            address issuer,
            string memory studentName,
            string memory studentId,
            string memory course,
            string memory grade,
            uint256 issuedAt,
            bool valid
        )
    {
        Certificate storage cert = certificates[certHash];
        require(cert.issuedAt != 0, "Certificate not found");

        return (
            cert.issuer,
            cert.studentName,
            cert.studentId,
            cert.course,
            cert.grade,
            cert.issuedAt,
            cert.valid
        );
    }
}
