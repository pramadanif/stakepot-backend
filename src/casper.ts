import axios from "axios";

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: number | string;
  method: string;
  params: Record<string, unknown>;
}

export interface JsonRpcResponse<T> {
  jsonrpc: "2.0";
  id: number | string;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

let requestId = 0;

export async function rpcCall<T>(
  nodeUrl: string,
  method: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const request: JsonRpcRequest = {
    jsonrpc: "2.0",
    id: ++requestId,
    method,
    params,
  };

  try {
    const response = await axios.post<JsonRpcResponse<T>>(nodeUrl, request, {
      timeout: 10000,
    });

    if (response.data.error) {
      throw new Error(
        `RPC Error: ${response.data.error.message} (code: ${response.data.error.code})`
      );
    }

    return response.data.result as T;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `RPC Connection Error: ${error.message}`
      );
    }
    throw error;
  }
}

export interface GetBlockResponse {
  block?: {
    hash: string;
    header: {
      height: number;
      timestamp: string;
      parent_hash: string;
    };
  };
  block_with_signatures?: {
    hash: string;
    header: {
      height: number;
      timestamp: string;
      parent_hash: string;
    };
  };
}

export interface GetStateRootHashResponse {
  state_root_hash: string;
}

export interface GetDeploysResponse {
  deploy_hashes: string[];
}

export interface Deploy {
  hash: string;
  header: {
    account: string;
    timestamp: string;
    ttl: string;
    gas_price: number;
    body_hash: string;
    dependencies: string[];
    chain_name: string;
  };
  payment: {
    ModuleBytes?: {
      module_bytes: string;
      args: Array<[string, unknown]>;
    };
    StoredContractByHash?: {
      hash: string;
      entry_point: string;
      args: Array<[string, unknown]>;
    };
  };
  session: {
    ModuleBytes?: {
      module_bytes: string;
      args: Array<[string, unknown]>;
    };
    StoredContractByHash?: {
      hash: string;
      entry_point: string;
      args: Array<[string, unknown]>;
    };
  };
  approvals: Array<{
    signer: string;
    signature: string;
  }>;
}

export interface ExecutionResult {
  block_hash: string;
  result: {
    Success?: {
      effect: {
        operations: Array<{
          operation_type: string;
          key: string;
        }>;
        transforms: Array<{
          key: string;
          transform: {
            WriteContract?: unknown;
            WriteCLValue?: unknown;
          };
        }>;
      };
      cost: string;
    };
    Failure?: {
      effect: {
        operations: Array<{
          operation_type: string;
          key: string;
        }>;
      };
      error_message: string;
      cost: string;
    };
  };
}

export async function getLatestBlock(
  nodeUrl: string
): Promise<GetBlockResponse> {
  return rpcCall<GetBlockResponse>(nodeUrl, "chain_get_block", {});
}

export async function getBlockByHeight(
  nodeUrl: string,
  height: number
): Promise<GetBlockResponse> {
  return rpcCall<GetBlockResponse>(nodeUrl, "chain_get_block", {
    block_identifier: {
      Height: height,
    },
  });
}

export async function getDeploys(
  nodeUrl: string,
  blockHash: string
): Promise<GetDeploysResponse> {
  return rpcCall<GetDeploysResponse>(nodeUrl, "chain_get_block_transfers", {
    block_identifier: {
      Hash: blockHash,
    },
  });
}

export async function getDeployInfo(
  nodeUrl: string,
  deployHash: string
): Promise<Deploy> {
  return rpcCall<Deploy>(nodeUrl, "info_get_deploy", {
    deploy_hash: deployHash,
  });
}

export async function getExecutionResults(
  nodeUrl: string,
  blockHash: string
): Promise<ExecutionResult[]> {
  return rpcCall<ExecutionResult[]>(nodeUrl, "chain_get_block_transfers", {
    block_identifier: {
      Hash: blockHash,
    },
  });
}
