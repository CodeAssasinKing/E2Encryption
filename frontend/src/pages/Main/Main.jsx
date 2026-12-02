import {Field, FieldLabel} from "@/components/ui/field.jsx"
import { Input } from "@/components/ui/input"
import {Button} from "@/components/ui/button.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern.jsx";
import { Dices } from "lucide-react";
import {useState} from "react";
import {useNavigate} from "react-router-dom";

function Main(){
    const [roomName, setRoomName] = useState("");
    const [username, setUsername] = useState("");
    const navigate = useNavigate();
    function JoinorCreate() {
      const cleanRoom = roomName.trim();
      const cleanUser = username.trim();
      if (!cleanRoom || !cleanUser) return;

      navigate(
        `/rooms/${encodeURIComponent(cleanRoom)}/${encodeURIComponent(cleanUser)}`
      );
    }

    function generateRoomName() {
      const randomBytes = new Uint8Array(6);
      window.crypto.getRandomValues(randomBytes);
      const randomCode = Array.from(randomBytes, (byte) =>
        byte.toString(16).padStart(2, "0")
      ).join("");
      setRoomName(`${randomCode.slice(0, 4)}-${randomCode.slice(4, 8)}-${randomCode.slice(8)}`);
    }

    return (
        <main className="relative isolate flex min-h-dvh w-full items-center justify-center overflow-hidden bg-background px-4 pb-8 pt-20 text-foreground sm:px-6 sm:pb-12 sm:pt-24">
          <AnimatedGridPattern
            width={36}
            height={36}
            numSquares={32}
            maxOpacity={0.12}
            duration={4}
            repeatDelay={1}
            className="z-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
          />
          <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
            <ThemeToggle />
          </div>
          <div className="relative z-10 w-full max-w-6xl">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
              <section className="mx-auto w-full max-w-xl lg:mx-0">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Private conversations
                </p>
                <h1 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                  A quieter space for private conversations.
                </h1>
                <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
                  Create a room or join one with a room code. Your messages are encrypted between participants.
                </p>
                <div className="mt-8 border-l-2 border-primary pl-4 text-sm leading-6 text-muted-foreground">
                  No account required. Choose a room code and a name to get started.
                </div>
              </section>

              <section className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
                <div className="mb-7">
                  <h2 className="text-xl font-semibold tracking-tight">Join a conversation</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Enter your room details to continue.
                  </p>
                </div>
                <div className="flex flex-col gap-5">
                  <Field className="gap-2">
                    <FieldLabel htmlFor="input-field-room-code" className="text-sm font-medium">
                      Room code
                    </FieldLabel>
                    <div className="flex min-w-0 gap-2">
                      <Input
                        id="input-field-room-code"
                        type="text"
                        placeholder="e.g. 1234-5678-90ab"
                        className="h-12 min-w-0 flex-1 rounded-lg bg-background px-3 text-left text-base shadow-none"
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        aria-label="Generate a random room code"
                        title="Generate a random room code"
                        className="h-12 shrink-0 gap-2 px-3"
                        onClick={generateRoomName}
                      >
                        <Dices aria-hidden="true" />
                        <span className="hidden sm:inline">Generate</span>
                      </Button>
                    </div>
                  </Field>
                  <Field className="gap-2">
                    <FieldLabel htmlFor="input-field-username" className="text-sm font-medium">
                      Username
                    </FieldLabel>
                    <Input
                      id="input-field-username"
                      type="text"
                      placeholder="Your name"
                      className="h-12 rounded-lg bg-background px-3 text-left text-base shadow-none"
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </Field>
                  <Button className="mt-1 h-12 w-full rounded-lg text-sm" onClick={JoinorCreate}>
                    JOIN OR CREATE
                  </Button>
                </div>
                <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
                  Use the same room code to meet in the same conversation.
                </p>
              </section>
            </div>
          </div>
        </main>
    )
}

export default Main;