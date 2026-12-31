import {ARROW} from '../shared/rotation-config.mjs';
import {createRotationGame} from '../shared/rotation-game.mjs';
export const createRotateArrow=args=>createRotationGame({...args,mode:'arrow',config:ARROW.configure(args.config)});
