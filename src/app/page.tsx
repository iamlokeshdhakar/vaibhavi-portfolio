import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Cover } from "@/components/cover";
import { Process } from "@/components/process";
import { Route } from "@/components/route";
import { Skills } from "@/components/skills";
import { Work } from "@/components/work";

export default function Home() {
  return (
    <>
      <Cover />
      <About />
      <Work />
      <Process />
      <Route />
      <Skills />
      <Contact />
    </>
  );
}
