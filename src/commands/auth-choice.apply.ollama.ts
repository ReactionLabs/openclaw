import type { OpenClawConfig } from "../config/config.js";
import type { ModelDefinitionConfig } from "../config/types.models.js";
import type { ApplyAuthChoiceParams, ApplyAuthChoiceResult } from "./auth-choice.apply.js";

const OLLAMA_DEFAULT_BASE_URL = "http://127.0.0.1:11434/v1";
const OLLAMA_DEFAULT_MODEL_ID = "llama3.3";

const OLLAMA_DEFAULT_MODEL: ModelDefinitionConfig = {
  id: OLLAMA_DEFAULT_MODEL_ID,
  name: "Llama 3.3",
  reasoning: false,
  input: ["text"],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  contextWindow: 8192,
  maxTokens: 81920,
};

export async function applyAuthChoiceOllama(
  params: ApplyAuthChoiceParams,
): Promise<ApplyAuthChoiceResult | null> {
  if (params.authChoice !== "ollama-local") {
    return null;
  }

  const nextConfig: OpenClawConfig = {
    ...params.config,
    models: {
      ...params.config.models,
      mode: params.config.models?.mode ?? "merge",
      providers: {
        ...params.config.models?.providers,
        ollama: {
          baseUrl: OLLAMA_DEFAULT_BASE_URL,
          apiKey: "ollama-local",
          api: "openai-completions",
          models: [OLLAMA_DEFAULT_MODEL],
        },
      },
    },
    agents: {
      ...params.config.agents,
      defaults: {
        ...params.config.agents?.defaults,
        model: {
          ...(typeof params.config.agents?.defaults?.model === "object" &&
          params.config.agents?.defaults?.model !== null
            ? params.config.agents.defaults.model
            : {}),
          primary: `ollama/${OLLAMA_DEFAULT_MODEL_ID}`,
        },
      },
    },
  };

  return {
    config: nextConfig,
    agentModelOverride: `ollama/${OLLAMA_DEFAULT_MODEL_ID}`,
  };
}
