import AmbientGlow from '../components/AmbientGlow'
import TicTacToe from '../components/TicTacToe'
import { siteContent } from '../content/siteContent'
import './PlayPage.css'

export default function PlayPage() {
  return (
    <main className="play-page">
      <AmbientGlow />

      <div className="section-inner">
        <h1 className="section-title">
          Play <span className="gradient-text">With Me</span>
        </h1>
        <p className="page-subtitle">{siteContent.play.subtitle}</p>

        <TicTacToe />
      </div>
    </main>
  )
}
