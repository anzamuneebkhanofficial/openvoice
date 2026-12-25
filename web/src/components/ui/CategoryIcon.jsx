import {
  LuCpu as Cpu,
  LuGraduationCap as GraduationCap,
  LuLandmark as Landmark,
  LuLeaf as Leaf,
  LuTrainFront as TrainFront,
  LuUsers as Users,
  LuTag as Tag,
} from "react-icons/lu";

const ICONS = {
  "public-services": TrainFront,
  train: TrainFront,
  technology: Cpu,
  cpu: Cpu,
  education: GraduationCap,
  "graduation-cap": GraduationCap,
  economy: Landmark,
  landmark: Landmark,
  society: Users,
  users: Users,
  environment: Leaf,
  leaf: Leaf,
};

export default function CategoryIcon({ name, className = "w-5 h-5" }) {
  const Icon = ICONS[name] || Tag;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
