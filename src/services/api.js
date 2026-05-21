import axios from 'axios';

const httpClient = axios.create({
  // Se estiver na Vercel, usa o link do Render. Se estiver na sua máquina, usa o localhost automaticamente.
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api', 
  headers: {
    'Content-Type': 'application/json'
  }
});

// =========================================================================
// ROTAS DO CONTROLADOR: UbsController.java (@RequestMapping("/api/ubs"))
// =========================================================================

/**
 * 1. Buscar próximas unidades -> @GetMapping("/proximas")
 * Lista as UBSs cadastradas no banco de dados.
 */
export const getUbsProximas = (lat, lon) => 
  httpClient.get(`/ubs/proximas?lat=${lat}&lon=${lon}`);

/**
 * 2. Fazer Check-in -> @PostMapping("/checkin")
 * CORREÇÃO: Alterado de 'axios.post' para 'httpClient.post' para respeitar a baseURL do Java.
 */
export const checkIn = (cpf, nome, unidadeId) => {
  return httpClient.post('/ubs/checkin', { cpf, nome, unidadeId });
};

/**
 * 3. Buscar Fila da Unidade por ID -> @GetMapping("/fila/{unidadeId}")
 * Traz a lista de pacientes aguardando na unidade específica.
 */
export const getFila = (unidadeId) => 
  httpClient.get(`/ubs/fila/${unidadeId}`);

/**
 * 4. Buscar ficha activa do paciente pelo CPF -> @GetMapping("/atendimento/ativa")
 * Caso o endpoint esteja diretamente mapeado na estrutura /ubs
 */
export const getFichaAtiva = (cpf) => 
  httpClient.get(`/ubs/atendimento/ativa?cpf=${cpf}`);


// =========================================================================
// ROTAS DE ATENDIMENTO CORRIGIDAS (Evita Erro 404 Not Found)
// =========================================================================

/**
 * 5. Finalizar atendimento / Sair da Fila (Check-out) -> @PostMapping("/atendimento/checkout/{fichaId}")
 * Movido para dentro do escopo `/ubs` para alinhar com o controlador unificado do Spring Boot.
 */
export const checkOut = (fichaId) => 
  httpClient.post(`/ubs/atendimento/checkout/${fichaId}`);

/**
 * 6. Chamar próximo paciente -> @PostMapping("/atendimento/chamar/{unidadeId}")
 * Rota corrigida para o painel chamar a senha vinculada à UBS correspondente.
 */
export const chamarProximo = (unidadeId) => 
  httpClient.post(`/ubs/atendimento/chamar/${unidadeId}`);