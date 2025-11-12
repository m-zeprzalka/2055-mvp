"use client"

import { useEffect, useState } from "react"
import { Story } from "inkjs"

interface Choice {
  index: number
  text: string
}

export default function GameScreen() {
  const [story, setStory] = useState<Story | null>(null)
  const [storyText, setStoryText] = useState<string[]>([])
  const [choices, setChoices] = useState<Choice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null)

  // Ładowanie i inicjalizacja skryptu Ink
  useEffect(() => {
    const loadStory = async () => {
      try {
        const response = await fetch("/story_simple.json")
        if (!response.ok) {
          throw new Error("Nie udało się załadować historii")
        }
        const storyData = await response.json()
        const storyInstance = new Story(storyData)
        setStory(storyInstance)
        continueStory(storyInstance)
        setIsLoading(false)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Nieznany błąd")
        setIsLoading(false)
      }
    }

    loadStory()
  }, [])

  // Funkcja kontynuująca historię
  const continueStory = (storyInstance: Story) => {
    const newText: string[] = []

    while (storyInstance.canContinue) {
      const line = storyInstance.Continue()
      if (line && line.trim()) {
        newText.push(line.trim())
      }
    }

    setStoryText(newText)
    setSelectedChoice(null) // Reset zaznaczenia przy nowej scenie

    // Pobierz dostępne wybory
    if (storyInstance.currentChoices.length > 0) {
      const newChoices = storyInstance.currentChoices.map((choice) => ({
        index: choice.index,
        text: choice.text,
      }))
      setChoices(newChoices)
    } else {
      setChoices([])
    }
  }

  // Obsługa kliknięcia przycisku - pierwszy klik zaznacza, drugi potwierdza
  const handleChoiceClick = (choiceIndex: number) => {
    if (selectedChoice === choiceIndex) {
      // Drugi klik na ten sam przycisk - potwierdź wybór
      if (story) {
        story.ChooseChoiceIndex(choiceIndex)
        continueStory(story)
      }
    } else {
      // Pierwszy klik lub zmiana wyboru - tylko zaznacz
      setSelectedChoice(choiceIndex)
    }
  }

  if (isLoading) {
    return (
      <div className="terminal-screen">
        <div className="terminal-content">
          <p className="terminal-text blink">ŁADOWANIE SYSTEMU...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="terminal-screen">
        <div className="terminal-content">
          <p className="terminal-text error">BŁĄD SYSTEMU: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="terminal-screen">
      <div className="terminal-header">
        <div className="terminal-title">PROJEKT 2055</div>
      </div>

      <div className="terminal-content">
        <div className="story-text">
          {storyText.map((line, index) => (
            <p key={index} className="terminal-text">
              {line}
            </p>
          ))}
        </div>

        {choices.length > 0 && (
          <div className="choices-container">
            <p className="terminal-text choices-prompt">
              WYBIERZ AKCJĘ:
              {selectedChoice !== null && " (KLIKNIJ PONOWNIE ABY POTWIERDZIĆ)"}
            </p>
            {choices.map((choice) => (
              <button
                key={choice.index}
                onClick={() => handleChoiceClick(choice.index)}
                className={`choice-button ${
                  selectedChoice === choice.index ? "selected" : ""
                }`}
              >
                &gt; {choice.text}
              </button>
            ))}
          </div>
        )}

        {choices.length === 0 && storyText.length > 0 && (
          <div className="game-over">
            <p className="terminal-text blink">
              [NACIŚNIJ F5 ABY ZRESTARTOWAĆ]
            </p>
          </div>
        )}
      </div>

      <div className="terminal-footer">
        <p className="terminal-status">
          READY █ {new Date().toLocaleTimeString("pl-PL")}
        </p>
      </div>
    </div>
  )
}
