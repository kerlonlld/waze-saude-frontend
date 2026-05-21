<template>
  <div class="min-h-screen bg-slate-50 p-4 md:p-6 font-sans antialiased text-slate-800">
    <div class="max-w-md mx-auto">
      
      <header class="text-center mb-8 mt-4">
        <h1 class="text-3xl font-black tracking-tight text-blue-600 flex items-center justify-center gap-2">
          <span>🚙</span> Waze da Saúde
        </h1>
        <p class="text-sm text-slate-500 mt-1">Fuja das filas, gerencie seu atendimento</p>
      </header>

      <div v-if="!minhaFicha" class="bg-white p-6 rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 transition-all">
        
        <div v-if="!unidadeSelecionadaParaConfirmar">
          <div class="flex items-center gap-3 mb-4">
            <span class="p-2 bg-blue-50 text-blue-600 rounded-lg text-xl">👤</span>
            <h2 class="text-xl font-bold text-slate-800">Entrar na Fila Virtual</h2>
          </div>
          
          <div class="space-y-4 mb-6">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Seu Nome Completo</label>
              <input 
                v-model="nomeCliente" 
                type="text"
                placeholder="Digite seu nome"
                :disabled="loading"
                class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:opacity-60 text-base"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Seu CPF</label>
              <input 
                v-model="cpf" 
                type="tel"
                placeholder="000.000.000-00"
                :disabled="loading"
                class="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:opacity-60 text-lg tracking-medium"
              />
            </div>
          </div>

          <div v-if="erro" class="mt-4 mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-xl text-sm font-medium flex items-center gap-2">
            <span>⚠️</span> {{ erro }}
          </div>

          <div class="mb-4">
            <button 
              @click="carregarUnidadesManualmente"
              :disabled="loading"
              class="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white p-3 rounded-xl font-bold transition-all text-sm shadow-sm"
            >
              <span>🔍</span> Buscar Unidades de Saúde
            </button>
          </div>

          <div class="mt-6 space-y-3">
            <div class="flex justify-between items-center border-b border-slate-100 pb-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Unidades Disponíveis</p>
              <span class="text-xs font-semibold bg-emerald-100 px-2 py-0.5 rounded text-emerald-700">Online</span>
            </div>

            <div v-if="loading && ubsProximas.length === 0" class="text-center py-8 text-slate-400 text-sm font-medium flex flex-col items-center gap-2">
              <span class="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
              Buscando unidades no servidor...
            </div>

            <div v-if="!loading && ubsProximas.length === 0" class="text-center py-8 text-slate-400 text-sm">
              Clique no botão acima para buscar as unidades de saúde.
            </div>

            <div 
              v-for="ubs in ubsProximas" 
              :key="ubs.idUnidade || ubs.id"
              @click="selecionarUbs(ubs)"
              :style="getOcupacaoStyle(ubs.taxaOcupacao)"
              class="p-4 border border-slate-100 rounded-xl cursor-pointer hover:shadow-md transition-all active:scale-[0.99] flex flex-col gap-2 group bg-white"
            >
              <div class="flex justify-between items-start">
                <div>
                  <p class="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{{ ubs.nome }}</p>
                  <p class="text-xs text-slate-400 mt-0.5">📍 {{ ubs.endereco }}</p>
                </div>
                <span class="text-xs font-bold px-2 py-0.5 bg-slate-100 rounded-md text-slate-600 shrink-0">
                  {{ ubs.distancia != null ? ubs.distancia.toFixed(0) : '0' }} km
                </span>
              </div>

              <div class="flex justify-between items-center mt-2 pt-2 border-t border-slate-100/60 text-sm">
                <span class="text-xs font-medium text-slate-500">
                  Fila: <strong class="text-blue-600 font-bold text-sm bg-blue-50 px-2 py-0.5 rounded-md">{{ ubs.ocupacaoAtual ?? 0 }} aguardando</strong>
                </span>
                <span class="font-bold flex items-center gap-1 text-slate-700">
                  ⏱️ {{ ubs.tempoEspera ?? 0 }} min
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-2">
          <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4 font-bold">
            📋
          </div>
          <h2 class="text-xl font-bold text-slate-800 mb-1">Confirmar seus Dados</h2>
          <p class="text-sm text-slate-500 mb-6">Confirme as informações abaixo antes de entrar na fila.</p>

          <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left space-y-3 mb-6">
            <div>
              <span class="text-xs font-semibold text-slate-400 uppercase block">Paciente</span>
              <span class="text-base font-bold text-slate-700 block">{{ nomeCliente }}</span>
              <span class="text-xs font-medium text-slate-500">CPF: {{ cpf }}</span>
            </div>
            <div class="border-t border-slate-200/60 pt-2">
              <span class="text-xs font-semibold text-slate-400 uppercase block">Unidade de Destino</span>
              <span class="text-base font-bold text-slate-800">{{ unidadeSelecionadaParaConfirmar.nome }}</span>
              <span class="text-xs text-slate-500 block mt-0.5">📍 {{ unidadeSelecionadaParaConfirmar.endereco }}</span>
            </div>
            <div class="border-t border-slate-200/60 pt-2 flex justify-between text-sm">
              <div>
                <span class="text-xs font-semibold text-slate-400 uppercase block">Espera Estimada</span>
                <span class="font-bold text-slate-700">⏱️ {{ unidadeSelecionadaParaConfirmar.tempoEspera ?? 0 }} min</span>
              </div>
              <div>
                <span class="text-xs font-semibold text-slate-400 uppercase block">Pessoas na Frente</span>
                <span class="font-bold text-blue-600">{{ unidadeSelecionadaParaConfirmar.ocupacaoAtual ?? 0 }} aguardando</span>
              </div>
            </div>
          </div>

          <div v-if="erro" class="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-xl text-sm font-medium text-left flex items-center gap-2">
            <span>⚠️</span> {{ erro }}
          </div>

          <div class="space-y-2">
            <button 
              @click="confirmarCheckIn"
              :disabled="loading"
              class="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-bold transition-all shadow-md shadow-blue-200 disabled:opacity-50 text-base"
            >
              {{ loading ? 'Enviando ao painel...' : '✓ Confirmar e Entrar na Fila' }}
            </button>
            
            <button 
              @click="cancelarPreSelecao"
              :disabled="loading"
              class="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 p-3 rounded-xl font-semibold transition-all text-sm"
            >
              Voltar e Mudar de Unidade
            </button>
          </div>
        </div>

      </div>

      <div v-else class="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden transition-all">
        <div class="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white text-center">
          <p class="text-xs font-bold uppercase tracking-widest text-blue-200/80 mb-1">Sua Ficha Virtual</p>
          <h2 class="text-xl font-bold truncate">{{ minhaFicha.unidadeSaude?.nome || 'Unidade de Atendimento' }}</h2>
        </div>

        <div class="p-6">
          <div class="text-center py-6 border-b border-dashed border-slate-200 relative mb-6">
            <div class="text-6xl font-black tracking-tighter text-blue-600 mb-1">
              {{ posicaoFila > 0 ? `${posicaoFila}º` : '1º' }}
            </div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Posição Atual na Fila</p>
          </div>

          <div class="space-y-3.5">
            <div class="flex justify-between items-center text-sm">
              <span class="text-slate-400 font-medium">Tempo decorrido:</span>
              <span class="font-bold text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                ⏳ {{ minhaFicha.tempoEsperaMinutos || 0 }} min
              </span>
            </div>
            
            <div class="flex justify-between items-center text-sm">
              <span class="text-slate-400 font-medium">Status do Ticket:</span>
              <span 
                class="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-sm" 
                :class="minhaFicha.status === 'EM_ATENDIMENTO' ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-200' : 'bg-emerald-100 text-emerald-800 ring-2 ring-emerald-200'"
              >
                {{ minhaFicha.status === 'EM_ATENDIMENTO' ? 'Em Chamada' : 'Aguardando' }}
              </span>
            </div>
          </div>

          <div 
            v-if="minhaFicha.status === 'EM_ATENDIMENTO'" 
            class="mt-6 p-4 bg-amber-50 border-2 border-amber-300 text-amber-900 rounded-xl text-center font-black text-base shadow-sm animate-pulse flex flex-col gap-1"
          >
            <span>🔔 SUA VEZ CHEGOU!</span>
            <span class="text-xs font-normal text-amber-700">Dirija-se imediatamente ao guichê da recepção.</span>
          </div>
          
          <button 
            @click="desistir"
            class="mt-8 w-full bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 p-3.5 rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2"
          >
            <span>❌</span> Cancelar Check-in / Sair da Fila
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as api from '../services/api';

const nomeCliente = ref(''); // Nova reatividades para o nome
const cpf = ref('');
const loading = ref(false);
const erro = ref('');
const ubsProximas = ref([]);
const minhaFicha = ref(null);
const posicaoFila = ref(0);

const unidadeSelecionadaParaConfirmar = ref(null);

let intervalId = null;
let localizacaoIntervalId = null;

function getOcupacaoStyle(taxa) {
  const taxaValida = taxa ?? 0;
  if (taxaValida >= 0.8) return { borderLeft: '6px solid #ef4444', backgroundColor: '#fef2f2' };
  if (taxaValida >= 0.4) return { borderLeft: '6px solid #f97316', backgroundColor: '#fff7ed' };
  return { borderLeft: '6px solid #10b981', backgroundColor: '#f0fdf4' };
}

// Gatilho acionado pelo botão de busca manual
async function carregarUnidadesManualmente() {
  loading.value = true;
  erro.value = '';
  await carregarUnidadesAutomaticamente();
  loading.value = false;
}

async function carregarUnidadesAutomaticamente() {
  if (minhaFicha.value) return;
  
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const res = await api.getUbsProximas(position.coords.latitude, position.coords.longitude);
          ubsProximas.value = res.data || [];
        } catch (e) {
          console.error("Falha na API de geolocalização, usando padrão:", e);
          await executarFiltroPadrao();
        }
      },
      async (error) => {
        console.warn("Permissão de localização negada ou indisponível. Usando coordenadas padrão.");
        await executarFiltroPadrao();
      },
      { timeout: 5000 }
    );
  } else {
    await executarFiltroPadrao();
  }
}

async function executarFiltroPadrao() {
  try {
    const res = await api.getUbsProximas(-23.55052, -46.633308);
    ubsProximas.value = res.data || [];
  } catch (e) {
    console.error('Erro crítico ao carregar unidades padrão do banco:', e);
    erro.value = 'Não foi possível estabelecer conexão com o servidor.';
  }
}

async function verificarFichaAtivaNoCarregamento() {
  const cpfSalvo = localStorage.getItem('cpf');
  const nomeSalvo = localStorage.getItem('nomeCliente');
  if (nomeSalvo) nomeCliente.value = nomeSalvo;

  if (cpfSalvo) {
    cpf.value = cpfSalvo;
    try {
      const resAtiva = await api.getFichaAtiva(cpfSalvo);
      if (resAtiva && resAtiva.data) {
        minhaFicha.value = resAtiva.data;
        localStorage.setItem('fichaId', String(resAtiva.data.id));
        iniciarPolling();
        return true;
      }
    } catch (err) {
      console.log("Nenhuma ficha ativa em andamento no banco.");
    }
  }
  return false;
}

function selecionarUbs(ubs) {
  if (!nomeCliente.value.trim()) {
    erro.value = 'Por favor, digite seu nome antes de selecionar uma Unidade.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (!cpf.value.trim()) {
    erro.value = 'Por favor, digite seu CPF antes de selecionar uma Unidade.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  erro.value = '';
  unidadeSelecionadaParaConfirmar.value = ubs;
}

function cancelarPreSelecao() {
  unidadeSelecionadaParaConfirmar.value = null;
  erro.value = '';
}

async function confirmarCheckIn() {
  if (!unidadeSelecionadaParaConfirmar.value) return;

  erro.value = '';
  loading.value = true;
  
  const unidadeId = unidadeSelecionadaParaConfirmar.value.idUnidade || unidadeSelecionadaParaConfirmar.value.id;
  
  try {
    // ENVIANDO O CPF E O NOME AGORA PARA O SEU MÉTODO DE CHECKIN
    // Nota: Certifique-se de que seu arquivo api.js aceita o parâmetro nome na chamada api.checkIn(cpf, nome, unidadeId)
    const res = await api.checkIn(cpf.value, nomeCliente.value, unidadeId);
    minhaFicha.value = res.data;
    ubsProximas.value = [];
    unidadeSelecionadaParaConfirmar.value = null;
    
    localStorage.setItem('fichaId', res.data.id);
    localStorage.setItem('cpf', cpf.value);
    localStorage.setItem('nomeCliente', nomeCliente.value);
    iniciarPolling();
  } catch (e) {
    const msg = e.response?.data?.message || 'Falha ao registrar check-in.';
    erro.value = msg;
  } finally {
    loading.value = false;
  }
}

async function atualizarFicha() {
  if (!minhaFicha.value) return;
  try {
    const idUnidade = minhaFicha.value.unidadeSaude?.idUnidade || minhaFicha.value.unidadeSaude?.id;
    if (!idUnidade) return;
    
    const res = await api.getFila(idUnidade);
    const idFichaAtual = minhaFicha.value.id;
    const { data } = res;
    
    const fichaAtualizada = data.find(f => f.id === idFichaAtual);
    
    if (!fichaAtualizada || fichaAtualizada.status === 'FINALIZADO' || fichaAtualizada.status === 'CANCELADO') {
      pararPolling();
      localStorage.removeItem('fichaId');
      minhaFicha.value = null;
      alert('Seu atendimento foi concluído ou retirado da fila.');
      await carregarUnidadesAutomaticamente();
      return;
    }
    
    minhaFicha.value = fichaAtualizada;
    const filaAguardando = data.filter(f => f.status === 'AGUARDANDO');
    const index = filaAguardando.findIndex(f => f.id === idFichaAtual);
    posicaoFila.value = index !== -1 ? index + 1 : 1;
  } catch (e) {
    console.error(e);
  }
}

async function desistir() {
  if (confirm('Tem certeza de que deseja sair da fila?')) {
    try {
      await api.checkOut(minhaFicha.value.id);
    } catch (e) {
      console.error(e);
    }
    pararPolling();
    localStorage.removeItem('fichaId');
    minhaFicha.value = null;
    await carregarUnidadesAutomaticamente();
  }
}

function iniciarPolling() {
  atualizarFicha();
  if (!intervalId) {
    intervalId = setInterval(atualizarFicha, 5000);
  }
}

function pararPolling() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

onMounted(async () => {
  loading.value = true;
  const temFichaAtiva = await verificarFichaAtivaNoCarregamento();
  
  await carregarUnidadesAutomaticamente();
  
  if (!temFichaAtiva) {
    localizacaoIntervalId = setInterval(carregarUnidadesAutomaticamente, 15000);
  }
  loading.value = false;
});

onUnmounted(() => {
  pararPolling();
  if (localizacaoIntervalId) clearInterval(localizacaoIntervalId);
});
</script>