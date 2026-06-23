/**
 * Badge de restrição alimentar: cor da categoria + ícone + rótulo.
 * A cor nunca é o único sinal (regra de acessibilidade `color-not-only`).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { DIETARY_META } from '@/constants/dietary';
import type { DietaryOption } from '@/types/establishment.types';

interface DietaryBadgeProps {
  option: DietaryOption;
  /** Usa o rótulo completo (telas de detalhe) em vez do curto. */
  full?: boolean;
}

export function DietaryBadge({ option, full = false }: DietaryBadgeProps) {
  const meta = DIETARY_META[option];
  return (
    <Badge
      label={full ? meta.fullLabel : meta.label}
      color={meta.color}
      icon={<MaterialCommunityIcons name={meta.icon} size={13} color={meta.color} />}
    />
  );
}

/** Lista horizontal de badges a partir de uma lista de opções. */
export function DietaryBadgeRow({ options }: { options: DietaryOption[] }) {
  return (
    <>
      {options.map((option) => (
        <DietaryBadge key={option} option={option} />
      ))}
    </>
  );
}
