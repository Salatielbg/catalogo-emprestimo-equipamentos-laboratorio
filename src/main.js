const STORAGE_KEY = 'equipamentos-lab-unemat';

const app = Vue.createApp({
    data() {
        return {
            equipamentos: [],
            equipamentoForm: {
                id: null,
                nome: '',
                categoria: '',
                patrimonio: '',
                status: 'disponível'
            },
            modoEdicao: false,
            filtro: ''
        };
    },
    created() {
        this.carregarDados();
    },
    watch: {
        equipamentos: {
            handler(newValue) {
                this.persistirDados(newValue);
            },
            deep: true
        }
    },
    computed: {
        totalEquipamentos() {
            return this.equipamentos.length;
        },
        totalDisponiveis() {
            return this.equipamentos.filter(e => e.status === 'disponível').length;
        },
        totalEmprestados() {
            return this.equipamentos.filter(e => e.status === 'emprestado').length;
        },
        equipamentosFiltrados() {
            const termo = this.filtro.toLowerCase().trim();
            if (!termo) {
                return this.equipamentos;
            }
            return this.equipamentos.filter(equipamento =>
                equipamento.nome.toLowerCase().includes(termo) ||
                equipamento.categoria.toLowerCase().includes(termo) ||
                equipamento.patrimonio.toLowerCase().includes(termo)
            );
        },
        isFormValid() {
            const form = this.equipamentoForm;
            return form.nome && form.categoria && form.patrimonio;
        }
    },
    methods: {
        carregarDados() {
            const dadosSalvos = localStorage.getItem(STORAGE_KEY);
            if (dadosSalvos) {
                try {
                    this.equipamentos = JSON.parse(dadosSalvos);
                } catch (e) {
                    console.error("Erro ao carregar dados do localStorage:", e);
                    localStorage.removeItem(STORAGE_KEY);
                }
            }
        },
        persistirDados(data) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        },
        salvarEquipamento() {
            if (!this.isFormValid) {
                return;
            }

            if (this.modoEdicao) {
                const index = this.equipamentos.findIndex(e => e.id === this.equipamentoForm.id);
                if (index !== -1) {
                    this.equipamentos[index] = { ...this.equipamentoForm };
                }
            } else {
                const novo = {
                    ...this.equipamentoForm,
                    id: Date.now()
                };
                this.equipamentos.push(novo);
            }

            this.limparFormulario();
        },
        editarEquipamento(equipamento) {
            this.modoEdicao = true;
            this.equipamentoForm = { ...equipamento };
        },
        removerEquipamento(id) {
            if (window.confirm("Tem certeza que deseja remover este equipamento?")) {
                this.equipamentos = this.equipamentos.filter(e => e.id !== id);
                this.limparFormulario();
            }
        },
        limparFormulario() {
            this.equipamentoForm = {
                id: null,
                nome: '',
                categoria: '',
                patrimonio: '',
                status: 'disponível'
            };
            this.modoEdicao = false;
        },
        cancelarEdicao() {
            this.limparFormulario();
        }
    }
});

app.mount('#app');