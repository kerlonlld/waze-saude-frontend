<template>
  <div class="min-h-screen bg-gray-100 p-6">
    <div class="max-w-5xl mx-auto">

      <!-- Cabeçalho com controles -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Painel UBS #{{ selectedUnit }}</h1>
          <p class="text-sm text-gray-500 mt-1">Visualize a fila e simule chamadas no PSF.</p>
        </div>
        <div class="flex items-center gap-3">
          <!-- Select alimentado dinamicamente pelas UBSs do Backend -->
          <select v-model="selectedUnit" @change="mudarUnidade" class="px-3 py-2 border rounded-md bg-white text-sm font-medium max-w-xs">
            <option v-if="unidades.length === 0" value="">Carregando unidades...</option>
            <option v-for="u in unidades" :key="u.idUnidade || u.id" :value="u.idUnidade || u.id">
              {{ u.nome }}
            </option>
          </select>
          <button @click="carregarFila(false)" :disabled="loading" class="text-blue-600 hover:text-blue-800 font-medium disabled:text-gray-400">
            {{ loading ? 'Atualizando...' : 'Atualizar' }}
          </button>
        </div>
      </div>

      <!-- Alerta de Erro caso a API falhe -->
      <div v-if="error" class="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded text-sm font-medium">
        ⚠️ {{ error }}
      </div>

      <!-- Filtros rápidos -->
      <div class="bg-white rounded-lg shadow p-4 mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
        <input v-model="search" placeholder="Buscar por nome ou CPF" class="flex-1 px-3 py-2 border rounded" />
        <select v-model="filterType" class="px-3 py-2 border rounded w-44">
          <option value="ALL">Todos</option>
          <option value="PRIORITY">Prioritário</option>
          <option value="NORMAL">Normal</option>
        </select>
        <label class="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input type="checkbox" v-model="autoRefresh" /> Auto-refresh (3s)
        </label>
        <div class="ml-auto text-sm text-gray-500">Última atualização: <span class="font-medium">{{ lastUpdatedText }}</span></div>
      </div>

      <!-- Botão principal e resumo -->
      <div class="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button @click="chamarProximo" :disabled="!!emAtendimento || loading || !selectedUnit" class="col-span-2 w-full bg-green-600 text-white px-6 py-3 rounded-lg font-bold shadow hover:bg-green-700 disabled:bg-gray-300 transition-colors">
          {{ emAtendimento ? 'AGUARDANDO FINALIZAR ATUAL' : 'CHAMAR PRÓXIMO PACIENTE' }}
        </button>
        <div class="bg-white rounded-lg shadow p-3 flex flex-col justify-center items-center">
          <div class="text-xs text-gray-500">Fila</div>
          <div class="text-2xl font-bold text-gray-800">{{ fila.length }}</div>
          <div class="text-xs text-gray-400">{{ fila.length === 1 ? 'paciente' : 'pacientes' }}</div>
        </div>
      </div>

      <!-- Atendimento ativo -->
      <div v-if="emAtendimento" class="bg-yellow-50 border-l-4 border-yellow-500 p-5 rounded-r-lg shadow-sm mb-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p class="text-xs font-semibold text-yellow-700 tracking-wider uppercase mb-1">Em Atendimento Ativo</p>
            <p class="text-2xl font-bold text-gray-900">{{ emAtendimento.paciente?.nomeCompleto }}</p>
            <p class="text-sm text-gray-600 mt-1">CPF: <span class="font-medium">{{ emAtendimento.paciente?.cpf }}</span>
              <span class="mx-2">|</span>
              Espera: <span class="font-medium text-amber-700">{{ emAtendimento.tempoEsperaMinutos }} min</span>
            </p>
          </div>
          <div class="flex gap-2">
            <button @click="finalizar(emAtendimento.id)" :disabled="loading" class="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700">Finalizar</button>
            <button @click="reagendar(emAtendimento.id)" class="bg-gray-200 text-gray-800 px-4 py-2 rounded-md">Reagendar</button>
          </div>
        </div>
      </div>

      <!-- Lista da fila com filtros aplicados -->
      <div class="mb-3 flex justify-between items-center">
        <h2 class="text-xl font-semibold text-gray-700">Fila de Espera</h2>
        <span class="bg-gray-200 text-gray-800 text-sm font-bold px-3 py-1 rounded-full">{{ filteredFila.length }}</span>
      </div>

      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div v-if="!selectedUnit" class="p-12 text-center text-gray-400 font-medium">⚠️ Selecione uma Unidade de Saúde para ver a fila.</div>
        <div v-else-if="!filteredFila.length" class="p-12 text-center text-gray-400 font-medium">📍 Nenhum paciente aguardando na fila desta unidade.</div>
        <div v-else class="divide-y divide-gray-200">
          <div v-for="(ficha, i) in filteredFila" :key="ficha.id" class="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
            <div class="flex items-center">
              <span class="font-black text-lg text-gray-400 min-w-[28px]">{{ i + 1 }}º</span>
              <div class="ml-4">
                <div class="text-gray-800 font-medium">{{ ficha.paciente?.nomeCompleto }}</div>
                <div class="text-xs text-gray-500">CPF: {{ ficha.paciente?.cpf }} • Prioridade: <span class="font-semibold">{{ ficha.prioridade || 'Normal' }}</span></div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-sm px-2.5 py-1 bg-amber-50 text-amber-800 font-semibold rounded">{{ ficha.tempoEsperaMinutos }} min</span>
              <button @click="verDetalhes(ficha)" class="text-sm text-blue-600 hover:underline">Detalhes</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import * as api from '../services/api';

const props = defineProps({ unidadeId: String });
const router = useRouter();

// Inicializa como array vazio para ser preenchido pela API do backend
const unidades = ref([]);
const selectedUnit = ref(props.unidadeId || '');

const fila = ref([]);
const emAtendimento = ref(null);
const loading = ref(false);
const error = ref(null);
const search = ref('');
const filterType = ref('ALL');
const autoRefresh = ref(true);
const lastUpdated = ref(null);
let intervalId = null;

const lastUpdatedText = computed(() => lastUpdated.value ? new Date(lastUpdated.value).toLocaleTimeString() : '—');

const filteredFila = computed(() => {
  let list = fila.value || [];
  if (filterType.value === 'PRIORITY') {
    list = list.filter(f => (f.prioridade || 'NORMAL') === 'PRIORITARIO');
  } else if (filterType.value === 'NORMAL') {
    list = list.filter(f => (f.prioridade || 'NORMAL') !== 'PRIORITARIO');
  }
  if (search.value.trim()) {
    const q = search.value.toLowerCase();
    list = list.filter(f => (f.paciente?.nomeCompleto || '').toLowerCase().includes(q) || (f.paciente?.cpf || '').includes(q));
  }
  return list;
});

// Busca as UBSs reais cadastradas no Java/Redis através das coordenadas geográficas
async function carregarListaUnidades() {
  try {
    const res = await api.getUbsProximas(-23.55052, -46.633308); 
    unidades.value = res.data || [];
    
    // Se a rota não veio com parâmetro na URL, seleciona a primeira do banco automaticamente
    if (!selectedUnit.value && unidades.value.length > 0) {
      const primeiraUbs = unidades.value[0];
      selectedUnit.value = primeiraUbs.idUnidade || primeiraUbs.id;
    }
  } catch (e) {
    console.error('Erro ao carregar lista real de unidades:', e);
    error.value = 'Falha ao conectar com o serviço de mapeamento de UBS.';
  }
}

async function carregarFila(silencioso = false) {
  if (!selectedUnit.value) return;
  if (!silencioso) loading.value = true;
  
  try {
    const res = await api.getFila(selectedUnit.value);
    fila.value = res.data.filter(f => f.status === 'AGUARDANDO');
    emAtendimento.value = res.data.find(f => f.status === 'EM_ATENDIMENTO') || null;
    error.value = null;
    lastUpdated.value = Date.now();
  } catch (e) {
    console.error('Erro ao atualizar fila:', e);
    if (!silencioso) error.value = 'Não foi possível carregar a lista de espera desta unidade.';
  } finally {
    if (!silencioso) loading.value = false;
  }
}

async function chamarProximo() {
  if (!selectedUnit.value) return;
  loading.value = true;
  try {
    await api.chamarProximo(selectedUnit.value);
    await carregarFila(true);
  } catch (e) {
    alert(e.response?.data?.message || 'A fila está vazia no momento.');
  } finally {
    loading.value = false;
  }
}

async function finalizar(fichaId) {
  loading.value = true;
  try {
    await api.checkOut(fichaId);
    await carregarFila(true);
  } catch (e) {
    alert('Erro ao finalizar o atendimento. Tente novamente.');
  } finally {
    loading.value = false;
  }
}

function verDetalhes(ficha) {
  alert(`Paciente: ${ficha.paciente?.nomeCompleto}\nCPF: ${ficha.paciente?.cpf}`);
}

function reagendar(fichaId) {
  alert('Função de reagendamento (simulada)');
}

function mudarUnidade() {
  carregarFila(false);
  router.push({ name: 'painel', params: { unidadeId: selectedUnit.value } });
}

onMounted(async () => {
  // Primeiro sincroniza a lista de UBSs com o Backend
  await carregarListaUnidades();
  // Depois busca a fila da UBS correspondente
  await carregarFila();
  
  if (autoRefresh.value) {
    intervalId = setInterval(() => carregarFila(true), 3000);
  }
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});

watchEffect(() => {
  if (!autoRefresh.value && intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  } else if (autoRefresh.value && !intervalId) {
    intervalId = setInterval(() => carregarFila(true), 3000);
  }
});
</script>