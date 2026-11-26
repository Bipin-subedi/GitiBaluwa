import riverSandImg from './river-sand.jpg';
import crushedStoneImg from './crushed-stone.jpg';
import cementBagsImg from './cement-bags.jpg';
import steelRebarImg from './steel-rebar.svg';
import bricksImg from './bricks.svg';
import timberImg from './timber.svg';
import tipperTruckImg from './tipper-truck.jpg';
import excavatorImg from './excavator.jpg';
import craneImg from './crane.jpg';
import compactorImg from './compactor.jpg';

export const MATERIAL_IMAGES = {
  Cement: cementBagsImg,
  Sand: riverSandImg,
  Aggregate: crushedStoneImg,
  Steel: steelRebarImg,
  Bricks: bricksImg,
  Timber: timberImg,
  default: cementBagsImg,
};

export const VEHICLE_IMAGES = {
  'Tipper Truck': tipperTruckImg,
  Excavator: excavatorImg,
  Crane: craneImg,
  Compactor: compactorImg,
  default: tipperTruckImg,
};

export {
  riverSandImg,
  crushedStoneImg,
  cementBagsImg,
  steelRebarImg,
  bricksImg,
  timberImg,
  tipperTruckImg,
  excavatorImg,
  craneImg,
  compactorImg,
};
