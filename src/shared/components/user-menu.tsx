import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useRouter } from '@tanstack/react-router'
import {
  ArrowRightLeftIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SettingsIcon,
  User,
} from 'lucide-react'
import { Button } from '#/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/shared/components/ui/dropdown-menu'
import { toast } from '#/shared/components/ui/toast'
import SwitchCharacterDialog from '#shared/components/character-switch/dialog'
import { Skeleton } from '#shared/components/ui/skeleton'
import { useGameContext } from '#shared/hooks/use-game-context'
import { authClient } from '../integrations/auth/auth-client'

type UserMenuProps = {
  username: string
}

// oxlint-disable-next-line oxc/only-used-in-recursion
export default function UserMenu({ username }: UserMenuProps) {
  const { currentCharacter, canAccessDashboard, isLoading } = useGameContext()
  const [isSwitchOpen, setIsSwitchOpen] = useState(false)

  if (isLoading) return <Skeleton className="h-8 w-36" />

  const characterFullName = currentCharacter
    ? `${currentCharacter.firstname} ${currentCharacter.lastname}`
    : ''
  return (
    <>
      <DropdownMenu>
        <UserMenu.Trigger characterName={characterFullName} />
        <UserMenu.Content
          username={username}
          characterName={characterFullName}
          canAccessDashboard={canAccessDashboard}
          onOpenSwitch={() => setIsSwitchOpen(true)}
        />
      </DropdownMenu>

      <SwitchCharacterDialog open={isSwitchOpen} onOpenChange={setIsSwitchOpen} />
    </>
  )
}

type UserMenuTriggerProps = {
  characterName: string
}

UserMenu.Trigger = function Trigger({ characterName }: UserMenuTriggerProps) {
  return (
    <DropdownMenuTrigger
      render={
        <Button variant="ghost" aria-label={characterName}>
          <User className="size-lg" />
          <span className="ml-2 max-w-35 truncate">{characterName}</span>
        </Button>
      }
    />
  )
}

type UserMenuContentProps = {
  username: string
  characterName: string
  canAccessDashboard: boolean
  onOpenSwitch: () => void
}

UserMenu.Content = function Content({
  username,
  characterName,
  canAccessDashboard,
  onOpenSwitch,
}: UserMenuContentProps) {
  const queryClient = useQueryClient()
  const router = useRouter()

  return (
    <DropdownMenuContent className="w-56">
      <DropdownMenuGroup>
        <DropdownMenuLabel className="text-center">{characterName}</DropdownMenuLabel>
        <DropdownMenuLabel>Mon compte - {username}</DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      {canAccessDashboard && (
        <>
          <DropdownMenuGroup>
            <DropdownMenuItem
              className="cursor-pointer"
              render={<Link to="/dashboard" preload={false} />}
            >
              <LayoutDashboardIcon /> Tableau de bord
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
        </>
      )}

      <DropdownMenuGroup>
        <DropdownMenuItem className="cursor-pointer" onClick={onOpenSwitch}>
          <ArrowRightLeftIcon /> Changer de personnage
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer" render={<Link to="/account/settings" />}>
          <SettingsIcon /> Paramètres
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer"
          onClick={async () =>
            await authClient.signOut({
              fetchOptions: {
                onSuccess: async () => {
                  queryClient.removeQueries({ queryKey: ['game-context'] })
                  await router.invalidate()
                  toast.success('Vous vous êtes déconnecté. A bientôt !')
                },
              },
            })
          }
        >
          <LogOutIcon /> Déconnexion
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  )
}
