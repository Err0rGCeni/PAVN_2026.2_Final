// frontend/src/constants/messages.ts
/**
 * Textos e mensagens de interface centralizados da aplicação.
 *
 * @packageDocumentation
 */

/** Dicionário imutável de strings exibidas ao usuário. */
export const MESSAGES = {
  app: {
    navAriaLabel: "Navegação principal",
    nav: {
      home: "Início",
      about: "Sobre",
    },
    theme: {
      dark: "Tema escuro",
      light: "Tema claro",
    },
    rootNotFound: "Elemento #root não encontrado no index.html",
  },

  apiStatus: {
    checking: "Verificando API...",
    online: "API online",
    offline: "API offline",
  },

  home: {
    loading: "Carregando dados...",
    retry: "Tentar novamente",
    plantsSectionTitle: "Instalações Solares",
    emptyPlants: "Nenhuma instalação cadastrada.",
  },

  analysis: {
    chart: {
      title: "Geração e radiação por dia",
      energy: "Geração (kWh)",
      radiation: "Radiação (kWh/m²)",
    },
    mapTitle: (name: string) => `Localização: ${name}`,
  },

  about: {
    title: "Sobre o Aplicativo",
    description:
      "Monitoramento de geração solar: cadastro de instalações fotovoltaicas e registro da energia gerada diariamente por cada uma.",
    credits:
      "Trabalho final de Programação Avançada 2026.2 — IFCE, Campus Fortaleza.",
  },

  plantCard: {
    readingsTitle: (count: number) => `Leituras de Geração (${count})`,
    coords: (id: number, lat: number, lon: number) =>
      `ID: ${id} | Lat: ${lat} | Lon: ${lon}`,
    powerBadge: (kwp: number) => `${kwp} kWp`,
  },

  readingList: {
    empty: "Nenhuma leitura registrada.",
    energy: (kwh: number) => `${kwh} kWh`,
  },

  crud: {
    panelAriaLabel: "Gerenciamento CRUD Solar",
    title: "Gerenciar Registros",
    entityGroupAriaLabel: "Entidade",
    operationGroupAriaLabel: "Operação CRUD",
    entities: {
      plant: "Instalação",
      reading: "Leitura",
    },
    operations: {
      create: "Criar",
      read: "Consultar",
      update: "Atualizar",
      delete: "Deletar",
    },
    buttons: {
      save: "Salvar Registro",
      saving: "Salvando...",
      search: "Buscar",
      searching: "Buscando...",
      update: "Atualizar Registro",
      updating: "Atualizando...",
      delete: "Excluir Registro",
      deleting: "Excluindo...",
    },
    idLookup: {
      labelPlant: "ID da Instalação",
      labelReading: "ID da Leitura",
      searchLabelPlant: "Consultar ID da Instalação",
      searchLabelReading: "Consultar ID da Leitura",
      placeholder: "Ex: 1",
      hintEmpty: "Informe um ID existente",
      hintFound: "Registro encontrado",
      hintNotFound: "ID não encontrado",
    },
    confirmDelete: {
      plant: (id: number) =>
        `Excluir a instalação #${id} e todas as suas leituras?`,
      reading: (id: number) => `Excluir a leitura #${id}?`,
    },
  },

  plantFields: {
    name: {
      label: "Nome",
      placeholder: "Ex: Telhado do bloco C",
      hint: (current: number, max = 100) =>
        `Máximo de ${max} caracteres (${current}/${max})`,
    },
    powerKwp: {
      label: "Potência (kWp)",
      placeholder: "Ex: 85.5",
      hint: "Deve ser maior que zero",
    },
    latitude: {
      label: "Latitude",
      placeholder: "Ex: -3.7609842",
      hint: "Valores entre -90 e 90",
    },
    longitude: {
      label: "Longitude",
      placeholder: "Ex: -38.529663",
      hint: "Valores entre -180 e 180",
    },
  },

  readingFields: {
    plant: {
      label: "Instalação",
      placeholder: "Selecione uma instalação...",
      hintLocked: "A instalação de uma leitura não pode ser alterada",
      hintSelected: "Instalação selecionada",
      hintRequired: "Selecione uma instalação",
    },
    readingDate: {
      label: "Data da Leitura",
      hintDuplicate: "Já existe leitura para esta instalação nesta data",
      hintDefault: "Máximo de 1 leitura por instalação/dia",
    },
    energyKwh: {
      label: "Energia Gerada (kWh)",
      placeholder: "Ex: 310.5",
      hint: "Valor mínimo: 0 kWh",
    },
    notes: {
      label: "Observações",
      placeholder: "Opcional (até 500 caracteres)",
      hint: (current: number, max = 500) =>
        `Opcional — máximo de ${max} caracteres (${current}/${max})`,
    },
  },

  feedback: {
    plantCreated: "Instalação cadastrada.",
    plantUpdated: "Instalação atualizada.",
    plantDeleted: "Instalação excluída.",
    readingCreated: "Leitura registrada.",
    readingUpdated: "Leitura atualizada.",
    readingDeleted: "Leitura excluída.",
  },

  errors: {
    unexpected: "Erro inesperado",
    network: "Não foi possível conectar à API",
    apiStatus: (status: number) => `Erro ${status} na API`,
  },

  radiation: {
    title: "Radiação Solar",
    plantLabel: "Instalação",
    periodLabel: "Período",
    periodOption: (days: number) => `Últimos ${days} dias e hoje`,
    loading: "Consultando a Open-Meteo...",
    retry: "Tentar novamente",
    noPlants: "Cadastre uma instalação para consultar a radiação.",
    noValue: "—",
    footnote: "O valor de hoje é uma previsão. “—” indica que não há dado.",
    columns: {
      day: "Data",
      radiation: "Radiação (kWh/m²)",
      sunshine: "Sol (h)",
      energy: "Geração (kWh)",
    },
  },
  
} as const;