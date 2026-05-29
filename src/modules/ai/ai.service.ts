import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiProvider, AiMessage, AiResponse } from './ai-provider.interface';
import { OpenAiProvider } from './providers/openai.provider';
import { ClaudeProvider } from './providers/claude.provider';
import { HuggingFaceProvider } from './providers/huggingface.provider';
import { OllamaProvider } from './providers/ollama.provider';
import { AiProvider as AiProviderEnum } from '@prisma/client';

@Injectable()
export class AiService {
  private readonly providers: Record<string, AiProvider>;
  private readonly logger = new Logger(AiService.name);

  constructor(
    private config: ConfigService,
    private openai: OpenAiProvider,
    private claude: ClaudeProvider,
    private huggingface: HuggingFaceProvider,
    private ollama: OllamaProvider,
  ) {
    this.providers = {
      OPENAI: this.openai,
      CLAUDE: this.claude,
      HUGGINGFACE: this.huggingface,
      OLLAMA: this.ollama,
    };
  }

  async complete(
    providerName: AiProviderEnum | 'OLLAMA',
    messages: AiMessage[],
    systemPrompt?: string,
  ): Promise<AiResponse> {
    let selectedProvider = providerName as string;
    
    // Si el proveedor no tiene API Key y no es Ollama (que es local), buscamos fallback
    if (selectedProvider !== 'OLLAMA' && !this.hasApiKey(selectedProvider as AiProviderEnum)) {
      this.logger.warn(`Proveedor ${selectedProvider} no disponible. Buscando alternativa...`);
      
      if (this.hasApiKey('OPENAI' as AiProviderEnum)) selectedProvider = 'OPENAI';
      else if (this.hasApiKey('CLAUDE' as AiProviderEnum)) selectedProvider = 'CLAUDE';
      else if (this.hasApiKey('HUGGINGFACE' as AiProviderEnum)) selectedProvider = 'HUGGINGFACE';
      else selectedProvider = 'OLLAMA'; // Último recurso: Ollama local
      
      this.logger.log(`Usando ${selectedProvider} como fallback.`);
    }

    const provider = this.providers[selectedProvider];
    if (!provider) {
      throw new BadRequestException(`El proveedor ${selectedProvider} no está implementado.`);
    }
    
    return provider.complete(messages, systemPrompt);
  }

  private hasApiKey(provider: AiProviderEnum): boolean {
    const keys: Record<string, string> = {
      OPENAI: 'OPENAI_API_KEY',
      HUGGINGFACE: 'HUGGINGFACE_API_KEY',
      CLAUDE: 'ANTHROPIC_API_KEY',
    };
    const keyName = keys[provider];
    return !!(keyName && this.config.get(keyName));
  }

  async completeJson<T>(
    providerName: AiProviderEnum | 'OLLAMA',
    messages: AiMessage[],
    systemPrompt?: string,
  ): Promise<T> {
    const response = await this.complete(providerName, messages, systemPrompt);
    
    const jsonMatch = response.content.match(/```json\s*([\s\S]*?)\s*```/);
    const raw = jsonMatch ? jsonMatch[1] : response.content;
    
    try {
      return JSON.parse(raw.trim()) as T;
    } catch (e) {
      this.logger.error('Error al parsear JSON de la IA. Contenido recibido:', raw);
      throw new BadRequestException('La respuesta de la IA no pudo ser procesada como un JSON válido.');
    }
  }
}