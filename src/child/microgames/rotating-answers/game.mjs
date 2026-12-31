import {ROTATING} from '../shared/rotation-config.mjs';
import {createRotationGame} from '../shared/rotation-game.mjs';
export const createRotatingAnswers=args=>createRotationGame({...args,mode:'wheel',config:ROTATING.configure(args.config)});
