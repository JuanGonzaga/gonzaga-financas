import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type TabKey = 'resumo' | 'receitas' | 'fixas' | 'variaveis';
type IncomeType = 'salario' | 'vale' | 'extra';
type ExpenseType = 'dinheiro' | 'vale';

type IncomeItem = {
  id: number;
  label: string;
  amount: number;
  type: IncomeType;
};

type ExpenseItem = {
  id: number;
  label: string;
  amount: number;
  category: string;
  type: ExpenseType;
};

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'resumo', label: 'Resumo' },
  { key: 'receitas', label: 'Receitas' },
  { key: 'fixas', label: 'Fixas' },
  { key: 'variaveis', label: 'Variaveis' },
];

const initialIncomes: IncomeItem[] = [
  { id: 1, label: 'Salario principal', amount: 3200, type: 'salario' },
  { id: 2, label: 'Vale alimentacao', amount: 650, type: 'vale' },
];

const initialFixedExpenses: ExpenseItem[] = [
  { id: 1, label: 'Aluguel', amount: 1200, category: 'Moradia', type: 'dinheiro' },
  { id: 2, label: 'Internet', amount: 120, category: 'Casa', type: 'dinheiro' },
];

const initialVariableExpenses: ExpenseItem[] = [
  { id: 1, label: 'Padaria', amount: 24, category: 'Alimentacao', type: 'dinheiro' },
  { id: 2, label: 'Posto', amount: 80, category: 'Transporte', type: 'dinheiro' },
];

const incomeTypeLabels: Record<IncomeType, string> = {
  salario: 'Salario',
  vale: 'Vale alimentacao',
  extra: 'Renda extra',
};

const expenseTypeLabels: Record<ExpenseType, string> = {
  dinheiro: 'Dinheiro',
  vale: 'Vale alimentacao',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('resumo');
  const [incomes, setIncomes] = useState<IncomeItem[]>(initialIncomes);
  const [fixedExpenses, setFixedExpenses] = useState<ExpenseItem[]>(initialFixedExpenses);
  const [variableExpenses, setVariableExpenses] = useState<ExpenseItem[]>(initialVariableExpenses);

  const [editingIncomeId, setEditingIncomeId] = useState<number | null>(null);
  const [editingFixedId, setEditingFixedId] = useState<number | null>(null);
  const [editingVariableId, setEditingVariableId] = useState<number | null>(null);

  const [incomeLabel, setIncomeLabel] = useState('');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeType, setIncomeType] = useState<IncomeType>('salario');

  const [fixedLabel, setFixedLabel] = useState('');
  const [fixedAmount, setFixedAmount] = useState('');
  const [fixedCategory, setFixedCategory] = useState('');
  const [fixedType, setFixedType] = useState<ExpenseType>('dinheiro');

  const [variableLabel, setVariableLabel] = useState('');
  const [variableAmount, setVariableAmount] = useState('');
  const [variableCategory, setVariableCategory] = useState('');
  const [variableType, setVariableType] = useState<ExpenseType>('dinheiro');

  const totals = useMemo(() => {
    const totalIncome = sumAmounts(incomes);
    const salaryIncome = sumAmounts(incomes.filter((item) => item.type !== 'vale'));
    const foodAllowance = sumAmounts(incomes.filter((item) => item.type === 'vale'));
    const totalFixed = sumAmounts(fixedExpenses);
    const totalVariable = sumAmounts(variableExpenses);
    const moneyExpenses = sumAmounts(
      [...fixedExpenses, ...variableExpenses].filter((item) => item.type === 'dinheiro')
    );
    const allowanceExpenses = sumAmounts(
      [...fixedExpenses, ...variableExpenses].filter((item) => item.type === 'vale')
    );

    return {
      totalIncome,
      salaryIncome,
      foodAllowance,
      totalFixed,
      totalVariable,
      moneyExpenses,
      allowanceExpenses,
      remainingMoney: salaryIncome - moneyExpenses,
      remainingAllowance: foodAllowance - allowanceExpenses,
      monthlyBalance: totalIncome - totalFixed - totalVariable,
    };
  }, [fixedExpenses, incomes, variableExpenses]);

  const resetIncomeForm = () => {
    setEditingIncomeId(null);
    setIncomeLabel('');
    setIncomeAmount('');
    setIncomeType('salario');
  };

  const resetFixedForm = () => {
    setEditingFixedId(null);
    setFixedLabel('');
    setFixedAmount('');
    setFixedCategory('');
    setFixedType('dinheiro');
  };

  const resetVariableForm = () => {
    setEditingVariableId(null);
    setVariableLabel('');
    setVariableAmount('');
    setVariableCategory('');
    setVariableType('dinheiro');
  };

  const saveIncome = () => {
    const amount = parseCurrency(incomeAmount);
    if (!incomeLabel.trim() || amount <= 0) {
      return;
    }

    if (editingIncomeId !== null) {
      setIncomes((current) =>
        current.map((item) =>
          item.id === editingIncomeId
            ? { ...item, label: incomeLabel.trim(), amount, type: incomeType }
            : item
        )
      );
    } else {
      setIncomes((current) => [
        {
          id: Date.now(),
          label: incomeLabel.trim(),
          amount,
          type: incomeType,
        },
        ...current,
      ]);
    }

    resetIncomeForm();
  };

  const saveFixedExpense = () => {
    const amount = parseCurrency(fixedAmount);
    if (!fixedLabel.trim() || !fixedCategory.trim() || amount <= 0) {
      return;
    }

    if (editingFixedId !== null) {
      setFixedExpenses((current) =>
        current.map((item) =>
          item.id === editingFixedId
            ? {
                ...item,
                label: fixedLabel.trim(),
                amount,
                category: fixedCategory.trim(),
                type: fixedType,
              }
            : item
        )
      );
    } else {
      setFixedExpenses((current) => [
        {
          id: Date.now(),
          label: fixedLabel.trim(),
          amount,
          category: fixedCategory.trim(),
          type: fixedType,
        },
        ...current,
      ]);
    }

    resetFixedForm();
  };

  const saveVariableExpense = () => {
    const amount = parseCurrency(variableAmount);
    if (!variableLabel.trim() || !variableCategory.trim() || amount <= 0) {
      return;
    }

    if (editingVariableId !== null) {
      setVariableExpenses((current) =>
        current.map((item) =>
          item.id === editingVariableId
            ? {
                ...item,
                label: variableLabel.trim(),
                amount,
                category: variableCategory.trim(),
                type: variableType,
              }
            : item
        )
      );
    } else {
      setVariableExpenses((current) => [
        {
          id: Date.now(),
          label: variableLabel.trim(),
          amount,
          category: variableCategory.trim(),
          type: variableType,
        },
        ...current,
      ]);
    }

    resetVariableForm();
  };

  const startIncomeEdit = (item: IncomeItem) => {
    setActiveTab('receitas');
    setEditingIncomeId(item.id);
    setIncomeLabel(item.label);
    setIncomeAmount(String(item.amount));
    setIncomeType(item.type);
  };

  const startFixedEdit = (item: ExpenseItem) => {
    setActiveTab('fixas');
    setEditingFixedId(item.id);
    setFixedLabel(item.label);
    setFixedAmount(String(item.amount));
    setFixedCategory(item.category);
    setFixedType(item.type);
  };

  const startVariableEdit = (item: ExpenseItem) => {
    setActiveTab('variaveis');
    setEditingVariableId(item.id);
    setVariableLabel(item.label);
    setVariableAmount(String(item.amount));
    setVariableCategory(item.category);
    setVariableType(item.type);
  };

  const deleteIncome = (id: number) => {
    setIncomes((current) => current.filter((item) => item.id !== id));
    if (editingIncomeId === id) {
      resetIncomeForm();
    }
  };

  const deleteFixedExpense = (id: number) => {
    setFixedExpenses((current) => current.filter((item) => item.id !== id));
    if (editingFixedId === id) {
      resetFixedForm();
    }
  };

  const deleteVariableExpense = (id: number) => {
    setVariableExpenses((current) => current.filter((item) => item.id !== id));
    if (editingVariableId === id) {
      resetVariableForm();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Planejamento mensal</Text>
          <Text style={styles.title}>Gonzaga Financas</Text>
          <Text style={styles.subtitle}>
            Organize entradas, contas fixas e gastos variaveis do dia a dia em um unico lugar.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Panorama do mes</Text>
          <View style={styles.summaryGrid}>
            <SummaryItem label="Entradas" value={formatCurrency(totals.totalIncome)} tone="neutral" />
            <SummaryItem label="Fixas" value={formatCurrency(totals.totalFixed)} tone="warning" />
            <SummaryItem label="Variaveis" value={formatCurrency(totals.totalVariable)} tone="warning" />
            <SummaryItem
              label="Saldo geral"
              value={formatCurrency(totals.monthlyBalance)}
              tone={totals.monthlyBalance >= 0 ? 'positive' : 'negative'}
            />
          </View>
        </View>

        <View style={styles.tabRow}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tabButton, activeTab === tab.key && styles.tabButtonActive]}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === 'resumo' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Separacao inteligente</Text>
              <View style={styles.metricRow}>
                <MetricCard
                  label="Dinheiro disponivel"
                  value={formatCurrency(totals.remainingMoney)}
                  helper="Receitas sem vale - gastos em dinheiro"
                  tone={totals.remainingMoney >= 0 ? 'positive' : 'negative'}
                />
                <MetricCard
                  label="Vale restante"
                  value={formatCurrency(totals.remainingAllowance)}
                  helper="Vale recebido - gastos no vale"
                  tone={totals.remainingAllowance >= 0 ? 'positive' : 'negative'}
                />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Totais detalhados</Text>
              <LineItem label="Salario e renda extra" value={formatCurrency(totals.salaryIncome)} />
              <LineItem label="Vale alimentacao recebido" value={formatCurrency(totals.foodAllowance)} />
              <LineItem label="Gastos pagos com dinheiro" value={formatCurrency(totals.moneyExpenses)} />
              <LineItem label="Gastos pagos com vale" value={formatCurrency(totals.allowanceExpenses)} />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Como usar no seu dia a dia</Text>
              <Text style={styles.tipText}>
                Cadastre aqui o salario e o vale, deixe as contas que se repetem em Fixas e use a aba
                Variaveis para anotar rapido posto, padaria, mercado e pequenos gastos.
              </Text>
            </View>
          </View>
        )}

        {activeTab === 'receitas' && (
          <View style={styles.section}>
            <EntryCard
              title={editingIncomeId !== null ? 'Editar receita' : 'Nova receita'}
              helper={
                editingIncomeId !== null
                  ? 'Ajuste os dados e toque em salvar.'
                  : 'Cadastre salario, vale alimentacao e rendas extras.'
              }
            >
              <InputField
                label="Descricao"
                value={incomeLabel}
                onChangeText={setIncomeLabel}
                placeholder="Ex.: Salario Abril"
              />
              <InputField
                label="Valor"
                value={incomeAmount}
                onChangeText={setIncomeAmount}
                placeholder="Ex.: 3200"
                keyboardType="numeric"
              />
              <Selector
                label="Tipo"
                options={[
                  { value: 'salario', label: 'Salario' },
                  { value: 'vale', label: 'Vale alimentacao' },
                  { value: 'extra', label: 'Renda extra' },
                ]}
                selectedValue={incomeType}
                onChange={(value) => setIncomeType(value as IncomeType)}
              />
              <ActionRow
                primaryLabel={editingIncomeId !== null ? 'Salvar receita' : 'Adicionar receita'}
                onPrimary={saveIncome}
                showSecondary={editingIncomeId !== null}
                secondaryLabel="Cancelar"
                onSecondary={resetIncomeForm}
              />
            </EntryCard>

            <ListCard
              title="Entradas cadastradas"
              items={incomes.map((item) => ({
                id: item.id,
                title: item.label,
                subtitle: incomeTypeLabels[item.type],
                value: formatCurrency(item.amount),
                onEdit: () => startIncomeEdit(item),
                onDelete: () => deleteIncome(item.id),
              }))}
              emptyText="Nenhuma receita cadastrada ainda."
            />
          </View>
        )}

        {activeTab === 'fixas' && (
          <View style={styles.section}>
            <EntryCard
              title={editingFixedId !== null ? 'Editar despesa fixa' : 'Nova despesa fixa'}
              helper={
                editingFixedId !== null
                  ? 'Atualize o valor, categoria ou forma de pagamento.'
                  : 'Cadastre as contas que se repetem todo mes.'
              }
            >
              <InputField
                label="Nome da conta"
                value={fixedLabel}
                onChangeText={setFixedLabel}
                placeholder="Ex.: Energia"
              />
              <InputField
                label="Valor"
                value={fixedAmount}
                onChangeText={setFixedAmount}
                placeholder="Ex.: 180"
                keyboardType="numeric"
              />
              <InputField
                label="Categoria"
                value={fixedCategory}
                onChangeText={setFixedCategory}
                placeholder="Ex.: Casa"
              />
              <Selector
                label="Forma de pagamento"
                options={[
                  { value: 'dinheiro', label: 'Dinheiro' },
                  { value: 'vale', label: 'Vale alimentacao' },
                ]}
                selectedValue={fixedType}
                onChange={(value) => setFixedType(value as ExpenseType)}
              />
              <ActionRow
                primaryLabel={editingFixedId !== null ? 'Salvar fixa' : 'Adicionar fixa'}
                onPrimary={saveFixedExpense}
                showSecondary={editingFixedId !== null}
                secondaryLabel="Cancelar"
                onSecondary={resetFixedForm}
              />
            </EntryCard>

            <ListCard
              title="Despesas fixas"
              items={fixedExpenses.map((item) => ({
                id: item.id,
                title: item.label,
                subtitle: `${item.category} | ${expenseTypeLabels[item.type]}`,
                value: formatCurrency(item.amount),
                onEdit: () => startFixedEdit(item),
                onDelete: () => deleteFixedExpense(item.id),
              }))}
              emptyText="Nenhuma despesa fixa cadastrada."
            />
          </View>
        )}

        {activeTab === 'variaveis' && (
          <View style={styles.section}>
            <EntryCard
              title={editingVariableId !== null ? 'Editar gasto variavel' : 'Lancar gasto variavel'}
              helper={
                editingVariableId !== null
                  ? 'Corrija o gasto selecionado e salve.'
                  : 'Use esta area para registrar padaria, posto, mercado e outros gastos do dia.'
              }
            >
              <InputField
                label="Descricao do gasto"
                value={variableLabel}
                onChangeText={setVariableLabel}
                placeholder="Ex.: Posto Shell"
              />
              <InputField
                label="Valor"
                value={variableAmount}
                onChangeText={setVariableAmount}
                placeholder="Ex.: 60"
                keyboardType="numeric"
              />
              <InputField
                label="Categoria"
                value={variableCategory}
                onChangeText={setVariableCategory}
                placeholder="Ex.: Transporte"
              />
              <Selector
                label="Pago com"
                options={[
                  { value: 'dinheiro', label: 'Dinheiro' },
                  { value: 'vale', label: 'Vale alimentacao' },
                ]}
                selectedValue={variableType}
                onChange={(value) => setVariableType(value as ExpenseType)}
              />
              <ActionRow
                primaryLabel={editingVariableId !== null ? 'Salvar gasto' : 'Adicionar gasto'}
                onPrimary={saveVariableExpense}
                showSecondary={editingVariableId !== null}
                secondaryLabel="Cancelar"
                onSecondary={resetVariableForm}
              />
            </EntryCard>

            <ListCard
              title="Gastos variaveis do mes"
              items={variableExpenses.map((item) => ({
                id: item.id,
                title: item.label,
                subtitle: `${item.category} | ${expenseTypeLabels[item.type]}`,
                value: formatCurrency(item.amount),
                onEdit: () => startVariableEdit(item),
                onDelete: () => deleteVariableExpense(item.id),
              }))}
              emptyText="Nenhum gasto variavel anotado ainda."
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryItem({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'neutral' | 'warning' | 'positive' | 'negative';
}) {
  return (
    <View style={[styles.summaryItem, toneStyles[tone]]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function MetricCard({
  label,
  value,
  helper,
  tone,
}: {
  label: string;
  value: string;
  helper: string;
  tone: 'positive' | 'negative';
}) {
  return (
    <View style={[styles.metricCard, tone === 'positive' ? styles.metricPositive : styles.metricNegative]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

function LineItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.lineItem}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  );
}

function EntryCard({
  title,
  helper,
  children,
}: {
  title: string;
  helper: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.helperText}>{helper}</Text>
      {children}
    </View>
  );
}

function ActionRow({
  primaryLabel,
  onPrimary,
  showSecondary,
  secondaryLabel,
  onSecondary,
}: {
  primaryLabel: string;
  onPrimary: () => void;
  showSecondary: boolean;
  secondaryLabel: string;
  onSecondary: () => void;
}) {
  return (
    <View style={styles.actionRow}>
      <Pressable onPress={onPrimary} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>{primaryLabel}</Text>
      </Pressable>
      {showSecondary && (
        <Pressable onPress={onSecondary} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>{secondaryLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'numeric';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6b7280"
        keyboardType={keyboardType ?? 'default'}
        style={styles.input}
      />
    </View>
  );
}

function Selector({
  label,
  options,
  selectedValue,
  onChange,
}: {
  label: string;
  options: Array<{ value: string; label: string }>;
  selectedValue: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.selectorRow}>
        {options.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.selectorButton,
              selectedValue === option.value && styles.selectorButtonActive,
            ]}
          >
            <Text
              style={[
                styles.selectorText,
                selectedValue === option.value && styles.selectorTextActive,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function ListCard({
  title,
  items,
  emptyText,
}: {
  title: string;
  items: Array<{
    id: number;
    title: string;
    subtitle: string;
    value: string;
    onEdit: () => void;
    onDelete: () => void;
  }>;
  emptyText: string;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {items.length === 0 ? (
        <Text style={styles.emptyText}>{emptyText}</Text>
      ) : (
        items.map((item) => (
          <View key={item.id} style={styles.listItem}>
            <View style={styles.listTextBlock}>
              <Text style={styles.listTitle}>{item.title}</Text>
              <Text style={styles.listSubtitle}>{item.subtitle}</Text>
              <View style={styles.inlineActions}>
                <Pressable onPress={item.onEdit} style={styles.inlineEditButton}>
                  <Text style={styles.inlineEditText}>Editar</Text>
                </Pressable>
                <Pressable onPress={item.onDelete} style={styles.inlineDeleteButton}>
                  <Text style={styles.inlineDeleteText}>Excluir</Text>
                </Pressable>
              </View>
            </View>
            <Text style={styles.listValue}>{item.value}</Text>
          </View>
        ))
      )}
    </View>
  );
}

function sumAmounts(items: Array<{ amount: number }>) {
  return items.reduce((sum, item) => sum + item.amount, 0);
}

function parseCurrency(value: string) {
  const normalized = value.replace(',', '.').replace(/[^0-9.]/g, '');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

const toneStyles = StyleSheet.create({
  neutral: {
    backgroundColor: '#dbeafe',
  },
  warning: {
    backgroundColor: '#fde68a',
  },
  positive: {
    backgroundColor: '#bbf7d0',
  },
  negative: {
    backgroundColor: '#fecaca',
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#07111f',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 18,
  },
  header: {
    gap: 6,
  },
  eyebrow: {
    color: '#f59e0b',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 22,
  },
  summaryCard: {
    backgroundColor: '#0f1b2d',
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryItem: {
    borderRadius: 18,
    padding: 14,
    minWidth: '47%',
    gap: 8,
  },
  summaryLabel: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '600',
  },
  summaryValue: {
    color: '#020617',
    fontSize: 20,
    fontWeight: '800',
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tabButton: {
    backgroundColor: '#142235',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
  },
  tabButtonActive: {
    backgroundColor: '#f59e0b',
  },
  tabText: {
    color: '#cbd5e1',
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#1f2937',
  },
  section: {
    gap: 16,
  },
  card: {
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  cardTitle: {
    color: '#0f172a',
    fontSize: 19,
    fontWeight: '800',
  },
  helperText: {
    color: '#64748b',
    fontSize: 14,
    lineHeight: 20,
  },
  metricRow: {
    gap: 12,
  },
  metricCard: {
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  metricPositive: {
    backgroundColor: '#ecfdf5',
  },
  metricNegative: {
    backgroundColor: '#fef2f2',
  },
  metricLabel: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  metricValue: {
    color: '#0f172a',
    fontSize: 24,
    fontWeight: '800',
  },
  metricHelper: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 18,
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  lineLabel: {
    color: '#334155',
    fontSize: 15,
    flex: 1,
  },
  lineValue: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  tipText: {
    color: '#334155',
    fontSize: 15,
    lineHeight: 22,
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#eef2ff',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: '#0f172a',
    fontSize: 15,
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  selectorButton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selectorButtonActive: {
    backgroundColor: '#0f172a',
  },
  selectorText: {
    color: '#334155',
    fontWeight: '700',
  },
  selectorTextActive: {
    color: '#f8fafc',
  },
  actionRow: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#0f766e',
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '800',
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  listTextBlock: {
    flex: 1,
    gap: 4,
  },
  listTitle: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
  listSubtitle: {
    color: '#64748b',
    fontSize: 13,
  },
  listValue: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '800',
    paddingTop: 2,
  },
  inlineActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  inlineEditButton: {
    backgroundColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  inlineEditText: {
    color: '#1d4ed8',
    fontSize: 13,
    fontWeight: '800',
  },
  inlineDeleteButton: {
    backgroundColor: '#fee2e2',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  inlineDeleteText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '800',
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
  },
});
