import { applyEach, max, maxLength, min, required, SchemaPathTree } from '@angular/forms/signals';
import {
  HERO_ALIAS_MAX_LENGTH,
  HERO_NAME_MAX_LENGTH,
  HeroPayload,
  Power,
  POWER_LEVEL_MAX,
  POWER_LEVEL_MIN,
  POWER_NAME_MAX_LENGTH,
} from '@shared/hero/interfaces/hero';

/** Espelha CreateHeroInputValidator / UpdateHeroInputValidator da WebApi. */
function powerSchema(power: SchemaPathTree<Power>) {
  required(power.name, { message: 'Informe o nome do poder' });
  maxLength(power.name, POWER_NAME_MAX_LENGTH, {
    message: `Máximo de ${POWER_NAME_MAX_LENGTH} caracteres`,
  });
  required(power.powerLevel, { message: 'Informe o nível' });
  min(power.powerLevel, POWER_LEVEL_MIN, { message: `Mínimo ${POWER_LEVEL_MIN}` });
  max(power.powerLevel, POWER_LEVEL_MAX, { message: `Máximo ${POWER_LEVEL_MAX}` });
}

export function heroFormSchema(hero: SchemaPathTree<HeroPayload>) {
  required(hero.name, { message: 'O nome é obrigatório' });
  maxLength(hero.name, HERO_NAME_MAX_LENGTH, { message: `Máximo de ${HERO_NAME_MAX_LENGTH} caracteres` });

  required(hero.alias, { message: 'O alias é obrigatório' });
  maxLength(hero.alias, HERO_ALIAS_MAX_LENGTH, { message: `Máximo de ${HERO_ALIAS_MAX_LENGTH} caracteres` });

  applyEach(hero.powers, powerSchema);
}
