import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Film, Ticket, Users, DollarSign } from "lucide-react"

interface StatsCardsProps {
  stats: {
    totalMovies: number
    totalBookings: number
    totalUsers: number
    totalRevenue: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Movies",
      value: stats.totalMovies,
      icon: Film,
      color: "text-blue-600",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: Ticket,
      color: "text-green-600",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Total Revenue",
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "text-primary",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
