import Ajv2020 from 'ajv/dist/2020.js';
import {createValidatorFromStructural} from './validate-core.mjs';
export const AJV_OPTIONS=Object.freeze({allErrors:true,strict:true,strictTypes:false,strictTuples:false});
export function createLessonValidator(schema,scripture){
 if(schema?.$schema!=='https://json-schema.org/draft/2020-12/schema')throw Error('Expected trusted draft 2020-12 schema');
 return createValidatorFromStructural(new Ajv2020(AJV_OPTIONS).compile(schema),scripture);
}
