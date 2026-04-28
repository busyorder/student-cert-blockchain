const CertRegistry = artifacts.require("CertRegistry");

module.exports = function(deployer) {
  deployer.deploy(CertRegistry);
};
