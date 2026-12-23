let count = 0

/**
 * Read from the term search as a script. It sends its cross-origin header twice, which browsers
 * refuse for a normal request.
 */
export const loadJsonp = <T>(url: string): Promise<T> =>
  new Promise((resolve, reject) => {
    const callbackName = `termSearch${++count}`
    const callbacks = window as unknown as Record<string, unknown>
    const script = document.createElement('script')
    const finish = () => {
      script.remove()
      delete callbacks[callbackName]
    }
    callbacks[callbackName] = (data: T) => {
      finish()
      resolve(data)
    }
    script.onerror = () => {
      finish()
      reject(new Error('The term search did not answer.'))
    }
    script.src = `${url}&json.wrf=${callbackName}`
    document.body.appendChild(script)
  })
