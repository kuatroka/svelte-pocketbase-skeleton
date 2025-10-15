import {goto} from '$app/navigation'
import {pb} from '$lib/pocketbase.js'
import {writable} from 'svelte/store'

export const currentUser = writable()

export const login = async (username, password) => {
  return await pb.collection('users')
                 .authWithPassword(username, password)
                 .then(_ => '')
                 .catch(err => {
                   // try to extract a helpful server message
                   try {
                     if (err?.data?.message) return err.data.message
                     if (err?.response?.data?.message) return err.response.data.message
                     if (err?.message) return err.message
                   } catch (e) {
                     // fallthrough
                   }
                   return String(err)
                 })
}
export const register = async (username, password) => {
  // client-side quick validation
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters.'
  }

  return await pb.collection('users')
                 .create({
                           email:           username,
                           password:        password,
                           passwordConfirm: password,
                         })
                 .then(_ => '')
                 .catch(err => {
                   // PocketBase returns structured error JSON on 4xx; try to format it
                   try {
                     // field-level validation errors are usually in err.data.data
                     if (err?.data?.data) {
                       const fd = err.data.data
                       const fields = Object.entries(fd).map(([k, v]) => {
                         // v may be an object with message/code
                         if (v?.message) return `${k}: ${v.message}`
                         return `${k}: ${JSON.stringify(v)}`
                       }).join('; ')
                       return `${err.data.message ?? 'Validation error'} - ${fields}`
                     }
                     if (err?.data?.message) return err.data.message
                     if (err?.response?.data?.message) return err.response.data.message
                     if (err?.message) return err.message
                   } catch (e) {
                     // ignore
                   }
                   return String(err)
                 })
}

export const logout = async () => {
  const loggedIn = pb.authStore.isValid
  pb.authStore.clear()
  if (loggedIn) {
    await goto('/login')
  }
}
