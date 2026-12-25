import { useHub } from '../state/HubContext'
import type { CellKind } from '../types'

interface CellProps {
  address: string
  kind: CellKind
  value?: string | number
  formula?: string
  display?: string
  className?: string
  colSpan?: number
  align?: 'left' | 'right' | 'center'
  inputType?: 'text' | 'number' | 'date' | 'select'
  options?: string[]
  onChange?: (value: string) => void
  tourId?: string
}

export function Cell({
  address,
  kind,
  value = '',
  formula,
  display,
  className = '',
  colSpan,
  align = 'left',
  inputType = 'text',
  options,
  onChange,
  tourId,
}: CellProps) {
  const { selected, setSelected } = useHub()
  const raw = String(value ?? '')
  const shown = display ?? raw
  const isSelected = selected?.address === address

  const select = () => {
    setSelected({
      address,
      kind,
      formula,
      raw: kind === 'formula' ? (formula ?? shown) : raw,
    })
  }

  const classes = [
    'sheet-cell',
    kind === 'input' ? 'cell-input' : '',
    kind === 'formula' ? 'cell-formula' : '',
    kind === 'header' ? 'cell-header' : '',
    kind === 'label' ? 'cell-label' : '',
    isSelected ? 'cell-selected' : '',
    align === 'right' ? 'align-right' : '',
    align === 'center' ? 'align-center' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <td
      className={classes}
      colSpan={colSpan}
      data-address={address}
      data-tour={tourId}
      onMouseDown={select}
    >
      {kind === 'input' && inputType === 'select' && options ? (
        <select
          value={raw}
          onFocus={select}
          onChange={(event) => onChange?.(event.target.value)}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : kind === 'input' ? (
        <input
          type={inputType === 'number' ? 'text' : inputType}
          value={raw}
          onFocus={select}
          onChange={(event) => onChange?.(event.target.value)}
        />
      ) : (
        <span className="cell-text">{shown}</span>
      )}
    </td>
  )
}
