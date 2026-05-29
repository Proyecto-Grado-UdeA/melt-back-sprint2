import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiProvider, AiMessage, AiResponse } from '../ai-provider.interface';

@Injectable()
export class OllamaProvider implements AiProvider {
  readonly providerName = 'OLLAMA';
  private readonly logger = new Logger(OllamaProvider.name);
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(private config: ConfigService) {
    this.baseUrl = this.config.get('OLLAMA_URL', 'http://localhost:11434');
    this.model = this.config.get('OLLAMA_MODEL', 'llama3');
  }

  async complete(messages: AiMessage[], systemPrompt?: string): Promise<AiResponse> {
    const allMessages = [];
    
    if (systemPrompt) {
      allMessages.push({ role: 'system', content: systemPrompt });
    }
    
    allMessages.push(...messages);

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          messages: allMessages,
          stream: false,
          format: 'json', // Forzamos formato JSON para los niveles de análisis
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Ollama error: ${error}`);
      }

      const data = await response.json();
      
      return {
        content: data.message.content,
        model: this.model,
        usage: {
          inputTokens: data.prompt_eval_count || 0,
          outputTokens: data.eval_count || 0,
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Error conectando con Ollama: ${message}`);
      throw new Error(`No se pudo conectar con Ollama en ${this.baseUrl}. ¿Está el servicio corriendo?`);
    }
  }
}