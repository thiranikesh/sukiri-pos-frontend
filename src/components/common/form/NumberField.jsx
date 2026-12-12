import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/** Numeric input. The value stays a string while typing; Zod schemas convert it. */
export default function NumberField({ control, name, label, description, prefix, suffix, step = 'any', className, ...inputProps }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          {label && <FormLabel>{label}</FormLabel>}
          <div className="relative">
            {prefix && (
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
                {prefix}
              </span>
            )}
            <FormControl>
              <Input
                type="number"
                inputMode="decimal"
                step={step}
                className={cn('tabular-nums', prefix && 'pl-10', suffix && 'pr-12')}
                {...inputProps}
                {...field}
                value={field.value ?? ''}
                onWheel={(e) => e.currentTarget.blur()}
              />
            </FormControl>
            {suffix && (
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                {suffix}
              </span>
            )}
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
