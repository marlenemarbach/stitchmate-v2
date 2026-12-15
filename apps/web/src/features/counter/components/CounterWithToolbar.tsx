import { type ProjectWithSubCounter } from "@/features/projects/types/project";
import { CountProvider } from "../contexts/CountContext";
import { Counter } from "./Counter";
import { CounterMenu } from "./CounterMenu";
import { SubCounter } from "./SubCounter";

export async function CounterWithToolbar({
  project,
}: {
  project: ProjectWithSubCounter;
}) {
  return (
    <CountProvider project={project}>
      <div className="relative mt-[16vh] place-self-center">
        <SubCounter
          className="absolute top-0 right-0 translate-x-[75%] -translate-y-[80%]"
          subCounter={project.subCounter}
        />
        <Counter />
      </div>
      <CounterMenu project={project} />
    </CountProvider>
  );
}
