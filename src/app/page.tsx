import Link from "next/link";
import { Header } from "@/components/marketing/header";
import { Hero } from "@/components/marketing/hero";

export default function HomePage() {
  return (
    <>
      <Header />
      <Hero />
      <section id="how-it-works" className="shell section">
        <div className="section-head">
          <span className="pill">How it works</span>
          <h2>Built for players who want more</h2>
          <p>
            This is where competitive energy meets lasting generosity, with every step designed to feel simple, sharp,
            and meaningful.
          </p>
        </div>
        <div className="grid-3">
          <div className="card">
            <h3>1. Choose your membership</h3>
            <p>Step into a premium golf experience where competition and giving move together.</p>
          </div>
          <div className="card">
            <h3>2. Share your latest form</h3>
            <p>Add your five most recent Stableford scores and let every round become part of your rise.</p>
          </div>
          <div className="card">
            <h3>3. Compete. Contribute. Celebrate.</h3>
            <p>Enter the monthly draw, back your chosen cause, and see where your game can lead.</p>
          </div>
        </div>
      </section>
      <section className="shell section">
        <div className="section-head">
          <span className="pill">Built for both sides of the experience</span>
          <h2>Designed to reward every round and deepen every contribution</h2>
          <p>
            One side is built for members chasing meaning and momentum. The other is built for the team shaping every
            result behind the scenes.
          </p>
        </div>
        <div className="grid-2">
          <div className="card">
            <h3>For players who want every round to matter</h3>
            <ul>
              <li>Keep your latest form close and your next draw in sight</li>
              <li>Turn strong play into real chances to win</li>
              <li>Back a charity that feels personal to you</li>
              <li>Track your progress, impact, and prize moments in one place</li>
              <li>Share winner proof with ease when your moment arrives</li>
            </ul>
          </div>
          <div className="card">
            <h3>For the team guiding every experience with confidence</h3>
            <ul>
              <li>Shape the draw experience with clarity and control</li>
              <li>Oversee members, subscriptions, and score activity at a glance</li>
              <li>Spotlight the right charities and keep their stories current</li>
              <li>Review winners, verify proof, and move payouts forward smoothly</li>
              <li>Follow the numbers that reveal growth, impact, and momentum</li>
            </ul>
            <Link className="cta cta-primary" href="/signup">
              Step inside the platform
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
