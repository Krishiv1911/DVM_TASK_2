// @ts-nocheck
import { Stack } from 'expo-router'

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#03002e' },
        headerTintColor: 'white',
        headerTitleAlign: 'center'
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: 'BOOKLIST APP DVM' }}
      />
    </Stack>
  )
}
