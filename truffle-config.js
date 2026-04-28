module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",
      port: 7545,          // 👈 same as Ganache
      network_id: "*",  // 👈 same as Ganache Chain ID
    },
  },
  compilers: {
    solc: {
      version: "0.8.19", // match your contract pragma
    },
  },
};
           