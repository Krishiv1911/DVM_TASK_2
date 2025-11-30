// @ts-nocheck
import React, { useState, useEffect } from 'react'
import {
  View,
  TextInput,
  FlatList,
  Text,
  Image,
  TouchableOpacity,
  ScrollView
} from 'react-native'
import useBookStore from './store'

function HomeScreen({ goToDetails, goToFavorites }) {
  const { favorites, lastSearch, results, setSearch } = useBookStore()
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState(results || [])
  const [menuOpen, setMenuOpen] = useState(false)
  const [showingLast, setShowingLast] = useState(!!(results && results.length))

  useEffect(() => {
    setBooks(results || [])
    setShowingLast(!!(results && results.length))
  }, [])

  const searchBooks = async () => {
    if (!query.trim()) return
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`
    )
    const data = await res.json()
    const docs = data.docs.slice(0, 20)
    setBooks(docs)
    setSearch(query, docs)
    setShowingLast(false)
  }

  const renderItem = ({ item }) => {
    const isFav = favorites.some(b => b.key === item.key)

    let subjectsArray = null
    if (Array.isArray(item.subject) && item.subject.length) subjectsArray = item.subject
    else if (Array.isArray(item.subject_facet) && item.subject_facet.length)
      subjectsArray = item.subject_facet

    const genres = subjectsArray ? subjectsArray.slice(0, 2) : null

    return (
      <TouchableOpacity
        onPress={() => goToDetails(item)}
        style={{
          backgroundColor: showingLast ? '#07053a' : '#120840',
          padding: 12,
          borderRadius: 12,
          marginBottom: 12,
          flexDirection: 'row'
        }}
      >
        {item.cover_i && (
          <Image
            source={{
              uri: `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
            }}
            style={{ width: 70, height: 105, marginRight: 12, borderRadius: 6 }}
          />
        )}
        <View style={{ flex: 1 }}>
          <Text
            style={{ color: 'white', fontSize: 16, fontWeight: '600' }}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text style={{ color: 'gray', marginTop: 4 }}>
            {item.author_name?.[0] || 'Unknown author'}
          </Text>
          <Text style={{ color: 'gray', marginTop: 4 }}>
            {item.first_publish_year ? `First published: ${item.first_publish_year}` : ''}
          </Text>
          <Text style={{ color: 'gray', marginTop: 4 }}>
            {genres ? `Genres: ${genres.join(', ')}` : 'Genres: N/A'}
          </Text>
          {isFav && (
            <Text style={{ color: '#2ecc71', marginTop: 6, fontSize: 12 }}>★ In favorites</Text>
          )}
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#03002e' }}>
      {menuOpen && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            flexDirection: 'row',
            zIndex: 20
          }}
        >
          <View
            style={{
              flex: 0.7,
              backgroundColor: '#05060b',
              paddingTop: 50,
              paddingHorizontal: 20
            }}
          >
            <Text style={{ color: 'white', fontSize: 20, fontWeight: '700', marginBottom: 20 }}>
              Menu
            </Text>

            <TouchableOpacity
              onPress={() => {
                setMenuOpen(false)
                goToFavorites()
              }}
              style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: '#4b5dff',
                  marginRight: 12,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Text style={{ color: 'white', fontSize: 16 }}>★</Text>
              </View>
              <Text style={{ color: 'white', fontSize: 16 }}>Favorites</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={{ flex: 0.3, backgroundColor: 'rgba(0,0,0,0.4)' }}
            onPress={() => setMenuOpen(false)}
          />
        </View>
      )}

      <View style={{ padding: 20, flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
          <TouchableOpacity
            onPress={() => setMenuOpen(true)}
            style={{ paddingHorizontal: 10, paddingVertical: 8, marginRight: 10 }}
          >
            <Text style={{ color: 'white', fontSize: 22 }}>☰</Text>
          </TouchableOpacity>

          <TextInput
            placeholder='Search books'
            placeholderTextColor='gray'
            onChangeText={setQuery}
            value={query}
            onSubmitEditing={searchBooks}
            style={{
              flex: 1,
              backgroundColor: 'white',
              padding: 10,
              borderRadius: 10
            }}
          />
        </View>

        {showingLast && books.length > 0 && lastSearch ? (
          <Text style={{ color: 'gray', marginBottom: 6, fontSize: 12 }}>
            Previous search: "{lastSearch}"
          </Text>
        ) : null}

        <FlatList data={books} keyExtractor={item => item.key} renderItem={renderItem} />
      </View>
    </View>
  )
}

function DetailScreen({ book, goBack }) {
  const { favorites, toggleFavorite } = useBookStore()
  const [details, setDetails] = useState(null)
  const isFav = favorites.some(b => b.key === book.key)

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const res = await fetch(`https://openlibrary.org${book.key}.json`)
        const data = await res.json()
        setDetails(data)
      } catch (e) {}
    }
    loadDetails()
  }, [book])

  let description = ''
  if (details && details.description) {
    if (typeof details.description === 'string') description = details.description
    else if (details.description.value) description = details.description.value
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#03002e' }} contentContainerStyle={{ padding: 20 }}>
      <TouchableOpacity
        onPress={goBack}
        style={{
          backgroundColor: '#4b5dff',
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 8,
          marginBottom: 16,
          alignSelf: 'flex-start'
        }}
      >
        <Text style={{ color: 'white', fontSize: 18 }}>←</Text>
      </TouchableOpacity>

      {book.cover_i && (
        <Image
          source={{
            uri: `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
          }}
          style={{ width: 220, height: 330, alignSelf: 'center', borderRadius: 10, marginBottom: 20 }}
        />
      )}

      <Text style={{ color: 'white', fontSize: 22, fontWeight: '700', marginBottom: 10 }}>
        {book.title}
      </Text>

      <Text style={{ color: 'gray', marginBottom: 6 }}>
        {book.author_name?.join(', ') || 'Unknown author'}
      </Text>

      {book.first_publish_year && (
        <Text style={{ color: 'gray', marginBottom: 6 }}>
          First published: {book.first_first_publish_year}
        </Text>
      )}

      {description ? (
        <Text style={{ color: 'white', marginTop: 10, marginBottom: 10 }}>{description}</Text>
      ) : (
        <Text style={{ color: 'gray', marginTop: 10, marginBottom: 10 }}>No description available.</Text>
      )}

      {book.publisher && (
        <Text style={{ color: 'white', marginBottom: 6 }}>
          Publishers: {book.publisher.slice(0, 5).join(', ')}
        </Text>
      )}

      {book.isbn && (
        <Text style={{ color: 'white', marginBottom: 6 }}>
          ISBNs: {book.isbn.slice(0, 5).join(', ')}
        </Text>
      )}

      {book.edition_count && (
        <Text style={{ color: 'white', marginBottom: 6 }}>
          Editions: {book.edition_count}
        </Text>
      )}

      {book.language && (
        <Text style={{ color: 'white', marginBottom: 6 }}>
          Languages: {book.language.join(', ')}
        </Text>
      )}

      {book.subject && (
        <Text style={{ color: 'white', marginTop: 6 }}>
          Subjects: {book.subject.slice(0, 10).join(', ')}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => toggleFavorite(book)}
        style={{
          backgroundColor: isFav ? '#ff6363' : '#2ecc71',
          paddingVertical: 10,
          paddingHorizontal: 16,
          borderRadius: 10,
          marginTop: 20,
          alignSelf: 'flex-start'
        }}
      >
        <Text style={{ color: 'white' }}>{isFav ? 'Remove favorite' : 'Add favorite'}</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

function FavoritesScreen({ goBack }) {
  const { favorites, toggleFavorite } = useBookStore()

  const renderFav = ({ item }) => (
    <TouchableOpacity
      onPress={() => goBack(item)}
      style={{
        backgroundColor: '#120840',
        padding: 12,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: 'row'
      }}
    >
      {item.cover_i && (
        <Image
          source={{
            uri: `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
          }}
          style={{ width: 60, height: 90, marginRight: 12, borderRadius: 6 }}
        />
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
          {item.title}
        </Text>
        <Text style={{ color: 'gray', marginTop: 4 }}>
          {item.author_name?.[0] || 'Unknown author'}
        </Text>
        <TouchableOpacity
          onPress={() => toggleFavorite(item)}
          style={{
            backgroundColor: '#ff6363',
            paddingVertical: 6,
            paddingHorizontal: 10,
            borderRadius: 8,
            marginTop: 8,
            alignSelf: 'flex-start'
          }}
        >
          <Text style={{ color: 'white' }}>Remove</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )

  return (
    <View style={{ flex: 1, backgroundColor: '#03002e', padding: 20 }}>
      <TouchableOpacity
        onPress={() => goBack(null)}
        style={{
          backgroundColor: '#4b5dff',
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 8,
          marginBottom: 16,
          alignSelf: 'flex-start'
        }}
      >
        <Text style={{ color: 'white', fontSize: 18 }}>←</Text>
      </TouchableOpacity>

      <FlatList data={favorites} keyExtractor={item => item.key} renderItem={renderFav} />
    </View>
  )
}

export default function App() {
  const [screen, setScreen] = useState('home')
  const [selectedBook, setSelectedBook] = useState(null)

  if (screen === 'details' && selectedBook) {
    return <DetailScreen book={selectedBook} goBack={() => setScreen('home')} />
  }

  if (screen === 'favorites') {
    return (
      <FavoritesScreen
        goBack={book => {
          if (book) {
            setSelectedBook(book)
            setScreen('details')
          } else {
            setScreen('home')
          }
        }}
      />
    )
  }

  return (
    <HomeScreen
      goToDetails={book => {
        setSelectedBook(book)
        setScreen('details')
      }}
      goToFavorites={() => setScreen('favorites')}
    />
  )
}
