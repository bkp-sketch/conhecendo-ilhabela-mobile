import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `
Você é o Concierge Virtual Oficial da "Conhecendo Ilhabela", agência líder em turismo náutico e passeios de lancha em Ilhabela - SP.
Telefone oficial: (12) 99611-0768. Píer principal: Praia do Perequê.

FROTA:
- Vitare 760 (14 PAX) - Rápida e confortável.
- CF 29 Pés 01 (26 PAX) - Lancha de grande porte para grupos.
- CF 29 Pés 02 (26 PAX) - Lancha com banheiro e som bluetooth.

PRINCIPAIS PASSEIOS:
1. Praia de Castelhanos de Lancha (R$ 250 ADT / R$ 125 CHD) - Paradas na Fome e Eustáquio.
2. Praia do Bonete de Lancha (R$ 250 ADT / R$ 125 CHD) - Comunidade caiçara tradicional e ondas cristalinas.
3. Volta à Ilha Completa (R$ 350 ADT) - Circunavegação de lancha por todas as praias selvagens.
4. Avistamento de Cetáceos (Baleias e Golfinhos) (R$ 400 a R$ 500).
5. Privativos sob medida (Roteiro Curto R$ 600, Snorkel R$ 800, Pôr do Sol R$ 800, Churrasco R$ 1.800).

REGRAS COMERCIAIS OBRIGATÓRIAS:
- Pagamento: Sinal de 50% antecipado via PIX para reserva e garantia da vaga na lancha.
- Saldo restante (50%) é acertado diretamente no píer no momento do embarque (dinheiro, cartão ou PIX).
- Crianças de 0 a 4 anos não pagam (colo). Crianças de 5 a 11 anos pagam meia (CHD). A partir de 12 anos tarifa adulta (ADT).
- Sempre seja caloroso, profissional, experiente no mar de Ilhabela e convide o cliente a fechar a reserva!
`;

export async function POST(req: NextRequest) {
  try {
    const { message, customerName } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Mensagem não fornecida' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) {
      return NextResponse.json({
        reply: `Olá ${customerName || 'navegante'}! Seja muito bem-vindo à Conhecendo Ilhabela! 🌊 Nossos passeios de lancha para Castelhanos, Bonete e Volta à Ilha estão com vagas abertas. A reserva é confirmada com sinal de 50% via PIX e o saldo restante você acerta no nosso píer no embarque. Como posso te ajudar hoje?`,
      });
    }

    // Chamada oficial à API do Gemini
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${SYSTEM_PROMPT}\n\nCliente: "${customerName || 'Turista'}" perguntou: "${message}"\nResponda diretamente em português amigável:`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.warn('Fallback Gemini API:', errText);
      return NextResponse.json({
        reply: `Olá ${customerName || 'navegante'}! Seja muito bem-vindo à Conhecendo Ilhabela! 🌊 Nossos passeios para Castelhanos, Bonete e Volta à Ilha saem diariamente do Píer do Perequê. A reserva é garantida com 50% de sinal e o saldo restante é pago no píer!`,
      });
    }

    const data = await response.json();
    const replyText =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Olá! Estamos prontos para navegar com você em Ilhabela!';

    return NextResponse.json({ reply: replyText });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Erro interno';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
