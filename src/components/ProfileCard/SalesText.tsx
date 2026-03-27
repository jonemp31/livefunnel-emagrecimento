import './SalesText.css'

interface SalesTextProps {
  name?: string
  age?: number
}

export default function SalesText({ name = 'Dra. Simone', age = 38 }: SalesTextProps) {
  return (
    <section className="sales-text sales-text--visible">
      <p className="sales-text__paragraph">
        Expert e especialista em emagrecimento saudável. Criadora da <strong className="sales-text__highlight">Receita do Mounjaro de Pobre</strong> que
        já ajudou mais de 5 mil mulheres a perder até 10kg em 30 dias de forma natural.{' '}
        <strong className="sales-text__bold">Assista a live e descubra como</strong> <span className="sales-text__heart">👩‍⚕️🔥</span>{' '}
        {age} anos, <span className="sales-text__city-white">São Paulo/SP</span>
      </p>
    </section>
  )
}
