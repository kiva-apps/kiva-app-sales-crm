import { useRegisterKivaClient } from '@kivacore/devtools'
import { useKivaClient } from '@kivacore/signin'

export function KivaDevtoolsClientRegistration() {
  const client = useKivaClient()

  useRegisterKivaClient(client)

  return null
}
