import { Children, forwardRef, isValidElement, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const EMPTY_VALUE = '__empty__'

function optionText(node) {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(optionText).join('')
  if (isValidElement(node)) return optionText(node.props.children)
  return ''
}

function collectOptions(children) {
  const options = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === 'option') {
      const label = optionText(child.props.children)
      const value = child.props.value !== undefined ? String(child.props.value) : label
      options.push({
        value,
        label,
        disabled: Boolean(child.props.disabled),
      })
      return
    }
    if (child.props?.children) options.push(...collectOptions(child.props.children))
  })
  return options
}

function toRadixValue(value) {
  return value === '' ? EMPTY_VALUE : String(value ?? '')
}

function fromRadixValue(value) {
  return value === EMPTY_VALUE ? '' : value
}

export const Select = forwardRef(function Select(
  { className, children, value, defaultValue, onChange, onBlur, name, disabled, placeholder = 'Select', ...props },
  ref,
) {
  const options = useMemo(() => collectOptions(children), [children])
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(() =>
    defaultValue !== undefined ? String(defaultValue) : options[0]?.value ?? '',
  )
  const currentValue = isControlled ? String(value ?? '') : internalValue
  const currentRef = useRef(currentValue)
  const triggerRef = useRef(null)

  useEffect(() => {
    currentRef.current = currentValue
  }, [currentValue])

  useImperativeHandle(ref, () => {
    const node = {
      focus: () => triggerRef.current?.focus(),
      blur: () => triggerRef.current?.blur(),
      name,
    }
    Object.defineProperty(node, 'value', {
      configurable: true,
      get: () => currentRef.current,
      set: (next) => {
        const normalized = next == null ? '' : String(next)
        currentRef.current = normalized
        if (!isControlled) setInternalValue(normalized)
      },
    })
    return node
  })

  const selected = options.find((option) => option.value === currentValue)
  const radixValue = options.some((option) => option.value === currentValue) ? toRadixValue(currentValue) : undefined

  const emitChange = (nextRadix) => {
    const next = fromRadixValue(nextRadix)
    currentRef.current = next
    if (!isControlled) setInternalValue(next)
    onChange?.({ target: { value: next, name }, currentTarget: { value: next, name } })
  }

  return (
    <SelectPrimitive.Root
      value={radixValue}
      onValueChange={emitChange}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        ref={triggerRef}
        type="button"
        aria-label={props['aria-label']}
        onBlur={onBlur}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-[3px] border border-[#d3c8b8] bg-[#f7f2ea] px-3 text-left text-sm text-[#2d2824] outline-none transition hover:border-[#92734D]/50 focus:border-[#92734D] focus:ring-2 focus:ring-[#92734D]/15 disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-[#8a8176]',
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder}>
          <span className="block truncate">{selected?.label || placeholder}</span>
        </SelectPrimitive.Value>
        <SelectPrimitive.Icon className="shrink-0 text-[#8a8176]">
          <ChevronDown size={16} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          side="bottom"
          sideOffset={6}
          collisionPadding={{ top: 124, bottom: 12, left: 8, right: 8 }}
          className="z-[80] max-h-[min(18rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[3px] border border-[#d3c8b8] bg-[#f7f2ea] shadow-[0_12px_32px_rgba(45,40,36,0.16)]"
        >
          <SelectPrimitive.Viewport className="max-h-[min(18rem,var(--radix-select-content-available-height))] overflow-y-auto p-1">
            {options.length === 0 ? (
              <div className="px-3 py-2 text-sm text-[#8a8176]">No options</div>
            ) : (
              options.map((option) => (
                <SelectPrimitive.Item
                  key={`${option.value}-${option.label}`}
                  value={toRadixValue(option.value)}
                  disabled={option.disabled}
                  className="relative flex cursor-pointer select-none items-center rounded-[3px] py-2 pl-8 pr-3 text-sm text-[#2d2824] outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-[#e4dccE] data-[highlighted]:text-[#6d5a40] data-[state=checked]:bg-[#efe8dc] data-[state=checked]:font-medium"
                >
                  <SelectPrimitive.ItemIndicator className="absolute left-2 inline-flex items-center text-[#92734D]">
                    <Check size={14} />
                  </SelectPrimitive.ItemIndicator>
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))
            )}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
})
