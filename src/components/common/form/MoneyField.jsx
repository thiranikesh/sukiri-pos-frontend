import NumberField from '@/components/common/form/NumberField'

export default function MoneyField(props) {
  return <NumberField prefix="Rs." step="0.01" min="0" {...props} />
}
