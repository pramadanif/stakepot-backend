
import { CasperServiceByJsonRPC, Contracts } from "casper-js-sdk";

const NODE_URL = "http://65.21.27.247:7777/rpc";
const PACKAGE_HASH = "hash-ad7cf89bbce2bf22800f531a8a5338ef3fa93938d3c7d47a6ed6286361b3ae6e";

async function main() {
    const client = new CasperServiceByJsonRPC(NODE_URL);

    console.log(`Querying state for package: ${PACKAGE_HASH}`);
    const stateRootHash = await client.getStateRootHash();
    const result = await client.getBlockState(stateRootHash, PACKAGE_HASH, []);

    if (!result.ContractPackage) {
        console.error("Result is not a ContractPackage");
        console.log(JSON.stringify(result, null, 2));
        return;
    }

    const versions = result.ContractPackage.versions;
    console.log("Versions found:", versions.length);

    // Get latest version
    const latestVersion = versions[versions.length - 1];
    console.log("Latest Version:", latestVersion);

    console.log(`CONTRACT_HASH=${latestVersion.contractHash}`);
}

main().catch(console.error);
